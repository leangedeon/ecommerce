import { currentHost, setSession } from "@/lib/auth"
import { isPlatformHost } from "@/lib/hosts"
import { authenticateOwner } from "@/lib/owners"
import { db, T } from "@/lib/db"
import { toSession } from "@/lib/users"
import { fail, json, rateLimit, readJson, sameOrigin, str } from "@/lib/api"

export async function POST(req: Request) {
  if (!sameOrigin(req) || !isPlatformHost(await currentHost())) return fail("No disponible", 404)
  if (!rateLimit(req, "owner-login", 8, 10 * 60_000)) return fail("Demasiados intentos. Esperá unos minutos.", 429)
  const body = await readJson(req)
  const user = await authenticateOwner(str(body?.email, 160), str(body?.password, 200))
  if (!user) return fail("Email o contraseña incorrectos.", 401)
  const { data: store } = await db().from(T.stores).select("id").eq("owner_user_id", user.id).maybeSingle()
  if (!store) return fail("Email o contraseña incorrectos.", 401)
  await setSession({ ...toSession(user, "owner"), storeId: store.id })
  return json({ ok: true })
}
