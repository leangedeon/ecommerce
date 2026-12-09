import { currentHost, getSession } from "@/lib/auth"
import { isPlatformHost } from "@/lib/hosts"
import { canPayOnline, planById } from "@/lib/plans"
import { ownerStore } from "@/lib/owners"
import { startSubscription } from "@/lib/billing"
import { fail, json, rateLimit, readJson, sameOrigin, str } from "@/lib/api"

/** El dueño paga, reactiva o cambia de plan: devuelve el link de Mercado Pago. */
export async function POST(req: Request) {
  if (!sameOrigin(req) || !isPlatformHost(await currentHost())) return fail("No disponible", 404)
  const s = await getSession("owner")
  if (!s?.storeId) return fail("Tu sesión venció. Volvé a ingresar.", 401)
  if (!rateLimit(req, "billing-checkout", 10, 10 * 60_000)) return fail("Demasiados intentos. Esperá unos minutos.", 429)
  const plan = planById(str((await readJson(req))?.plan, 20))
  if (!plan) return fail("Elegí un plan.")
  const store = await ownerStore(s.userId, s.storeId)
  if (!store) return fail("No encontramos tu tienda.", 404)
  if (!canPayOnline(plan, store.plan)) return fail(plan.price === null ? `El plan ${plan.name} se contrata por WhatsApp.` : "Elegí un plan.")
  try {
    return json({ url: await startSubscription(store.id, plan.id, s.email) })
  } catch (e) {
    console.error("[billing/checkout]", (e as Error).message)
    return fail("Mercado Pago no respondió. Probá de nuevo en unos minutos.", 502)
  }
}
