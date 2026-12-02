import { NextResponse } from "next/server"
import { getAuthorizedPayment, getPreapproval, parseRef, syncStoreBilling } from "@/lib/billing"
import { validSignature } from "@/lib/mercadopago"

/**
 * Webhook de las suscripciones de la plataforma (subscription_preapproval y
 * subscription_authorized_payment). No es imprescindible: el cron diario y la
 * vuelta del checkout también sincronizan. Para usarlo, en la app de Mercado
 * Pago se agrega https://<plataforma>/api/billing/webhook.
 *
 * Nunca confía en el cuerpo: solo usa el id para consultar la API.
 */
export async function POST(req: Request) {
  const url = new URL(req.url)
  const body = (await req.json().catch(() => ({}))) as { type?: string; topic?: string; data?: { id?: string } }
  const type = body.type || body.topic || url.searchParams.get("type") || url.searchParams.get("topic") || ""
  const id = String(body.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "")
  if (!id) return NextResponse.json({ ok: true, ignored: true })

  const secret = process.env.MP_WEBHOOK_SECRET
  if (secret && !validSignature(secret, req.headers, id)) return NextResponse.json({ error: "firma inválida" }, { status: 401 })

  try {
    let preapprovalId: string | null = null
    if (type === "subscription_preapproval" || type === "preapproval") preapprovalId = id
    else if (type === "subscription_authorized_payment") preapprovalId = (await getAuthorizedPayment(id)).preapproval_id ?? null
    if (!preapprovalId) return NextResponse.json({ ok: true, ignored: true, type })

    const ref = parseRef((await getPreapproval(preapprovalId)).external_reference)
    // Suscripciones de otros productos de la misma cuenta (mensajito.app): se ignoran.
    if (!ref) return NextResponse.json({ ok: true, ignored: true })
    const row = await syncStoreBilling(ref.storeId)
    return NextResponse.json({ ok: true, status: row.billing_status })
  } catch (e) {
    console.error("[billing/webhook]", (e as Error).message)
    // 200 para que Mercado Pago no reintente sin fin por un error puntual: el cron lo corrige.
    return NextResponse.json({ ok: false })
  }
}

export const GET = () => NextResponse.json({ ok: true })
