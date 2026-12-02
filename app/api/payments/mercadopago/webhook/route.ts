import { currentStore } from "@/lib/auth"
import { decrypt } from "@/lib/crypto"
import { storePayments, validSignature } from "@/lib/mercadopago"
import { syncMpPayment } from "@/lib/orders"

/**
 * Notificaciones de Mercado Pago (se configura sola en cada preferencia).
 * Nunca confiamos en el contenido: con el id consultamos el pago a la API
 * con el token de la tienda y recién ahí actualizamos el pedido.
 */
export async function POST(req: Request) {
  const store = await currentStore()
  if (!store || !store.mpReady) return new Response("ok")
  const url = new URL(req.url)
  const body = (await req.json().catch(() => ({}))) as { type?: string; action?: string; data?: { id?: string | number } }
  const type = body.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic")
  const id = String(body.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "")
  if (type !== "payment" || !/^\d+$/.test(id)) return new Response("ok")

  const payments = await storePayments(store.id)
  if (payments.mpWebhookSecretEnc && !validSignature(decrypt(payments.mpWebhookSecretEnc), req.headers, url.searchParams.get("data.id") ?? id)) {
    return new Response("firma inválida", { status: 401 })
  }
  await syncMpPayment(store, id)
  return new Response("ok")
}
