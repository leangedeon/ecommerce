import { NextResponse } from "next/server"
import { db, T } from "@/lib/db"
import { syncStoreBilling } from "@/lib/billing"

export const maxDuration = 300

/**
 * Cron diario (vercel.json): sincroniza las suscripciones con Mercado Pago y
 * bloquea las tiendas cuyo período pago venció (pasados los días de gracia).
 * Vercel manda "Authorization: Bearer CRON_SECRET".
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new NextResponse("No autorizado", { status: 401 })

  const { data, error } = await db().from(T.stores).select("id, slug").neq("billing_status", "exempt")
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const results: { slug: string; status?: string; error?: string }[] = []
  for (const s of data ?? []) {
    try {
      const row = await syncStoreBilling(s.id)
      results.push({ slug: s.slug, status: row.billing_status })
    } catch (e) {
      results.push({ slug: s.slug, error: (e as Error).message })
    }
  }
  return NextResponse.json({ ok: true, checked: results.length, results })
}
