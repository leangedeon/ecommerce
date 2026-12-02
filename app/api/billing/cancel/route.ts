import { currentHost, getSession } from "@/lib/auth"
import { isPlatformHost } from "@/lib/hosts"
import { ownerStore } from "@/lib/owners"
import { cancelSubscription } from "@/lib/billing"
import { fail, json, sameOrigin } from "@/lib/api"

/** Cancela el débito automático. La tienda sigue online hasta el fin del período pago. */
export async function POST(req: Request) {
  if (!sameOrigin(req) || !isPlatformHost(await currentHost())) return fail("No disponible", 404)
  const s = await getSession("owner")
  if (!s?.storeId) return fail("Tu sesión venció. Volvé a ingresar.", 401)
  const store = await ownerStore(s.userId, s.storeId)
  if (!store) return fail("No encontramos tu tienda.", 404)
  await cancelSubscription(store.id)
  return json({ ok: true })
}
