import { timingSafeEqual } from "crypto"
import { invalidateStore } from "@/lib/cache"
import { db, T } from "@/lib/db"
import { fail, json } from "@/lib/api"

/**
 * Invalida la caché de todas las tiendas. Lo usan los scripts que escriben
 * directo en la base (seeds, importaciones). Protegido con REVALIDATE_SECRET.
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? ""
  const given = req.headers.get("x-revalidate-secret") ?? ""
  if (!secret || given.length !== secret.length || !timingSafeEqual(Buffer.from(given), Buffer.from(secret))) return fail("No autorizado", 401)
  const { data } = await db().from(T.stores).select("id")
  for (const s of data ?? []) invalidateStore(s.id, { settings: true })
  return json({ ok: true, stores: data?.length ?? 0 })
}
