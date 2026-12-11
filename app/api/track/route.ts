import { currentStore } from "@/lib/auth"
import { db, T } from "@/lib/db"
import { rateLimit, readJson, str } from "@/lib/api"

const TYPES = new Set(["whatsapp_click", "phone_click", "email_click", "generate_lead", "finance_request"])

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|curl|wget|python|monitor/i

/**
 * Registro propio: clics de contacto (tablero del admin) y páginas vistas
 * (contador diario sin cookies, para el reporte por email).
 */
export async function POST(req: Request) {
  const store = await currentStore()
  if (!store) return new Response(null, { status: 204 })
  const body = await readJson(req)
  const type = str(body?.type, 40)
  if (type === "page_view") {
    if (BOT.test(req.headers.get("user-agent") ?? "") || !rateLimit(req, `view:${store.id}`, 120)) return new Response(null, { status: 204 })
    const path = str(body?.path, 200).split(/[?#]/)[0]
    if (!path.startsWith("/")) return new Response(null, { status: 204 })
    // Si todavía no se corrió la migración 005, falla en silencio.
    await db().rpc("ecommerce_track_view", { p_store: store.id, p_path: path, p_visit: body?.visit === true })
    return new Response(null, { status: 204 })
  }
  if (!rateLimit(req, `track:${store.id}`, 60)) return new Response(null, { status: 204 })
  if (!TYPES.has(type)) return new Response(null, { status: 204 })
  const productId = str(body?.productId, 40)
  const meta = body?.meta && typeof body.meta === "object" ? Object.fromEntries(Object.entries(body.meta).slice(0, 10).map(([k, v]) => [k, String(v).slice(0, 120)])) : {}
  await db().from(T.events).insert({ store_id: store.id, type, product_id: /^[0-9a-f-]{36}$/.test(productId) ? productId : null, path: str(body?.path, 200), meta })
  return new Response(null, { status: 204 })
}
