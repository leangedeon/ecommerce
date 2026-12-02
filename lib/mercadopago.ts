import "server-only"
import { createHmac, timingSafeEqual } from "node:crypto"
import { db, T } from "@/lib/db"
import { decrypt } from "@/lib/crypto"
import type { PaymentSettings } from "@/lib/types"

/**
 * Mercado Pago (Checkout Pro) por API REST, con las credenciales de cada
 * tienda. La tienda carga su access token desde su panel; acá solo se usa del
 * lado del servidor y nunca viaja al navegador.
 */

const API = "https://api.mercadopago.com"

export class MpError extends Error {
  constructor(message: string, public status = 0) {
    super(message)
  }
}

async function mp<T>(token: string, path: string, init?: { method?: string; body?: unknown; idempotencyKey?: string }): Promise<T> {
  const r = await fetch(`${API}${path}`, {
    method: init?.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init?.idempotencyKey ? { "X-Idempotency-Key": init.idempotencyKey } : {}),
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  })
  const data = (await r.json().catch(() => ({}))) as T & { message?: string; error?: string }
  if (!r.ok) throw new MpError(data.message || data.error || `Mercado Pago respondió ${r.status}`, r.status)
  return data
}

export const isTestToken = (token: string) => token.startsWith("TEST-")

/** Verifica el access token y devuelve la cuenta (para mostrarla en el panel). */
export async function mpAccount(token: string) {
  const me = await mp<{ id: number; nickname: string; email: string; site_id: string }>(token, "/users/me")
  return { id: me.id, nickname: me.nickname, email: me.email, site: me.site_id, test: isTestToken(token) }
}

export async function storePayments(storeId: string): Promise<Partial<PaymentSettings>> {
  const { data, error } = await db().from(T.stores).select("payments").eq("id", storeId).single()
  if (error) throw error
  return (data?.payments ?? {}) as Partial<PaymentSettings>
}

export async function mpTokenFor(storeId: string) {
  const p = await storePayments(storeId)
  if (!p.mpAccessTokenEnc) throw new MpError("La tienda no tiene Mercado Pago configurado.")
  return decrypt(p.mpAccessTokenEnc)
}

export type MpPreferenceInput = {
  orderId: string
  items: { id: string; title: string; quantity: number; unit_price: number; picture_url?: string }[]
  payer: { name: string; email: string; phone?: string }
  backUrl: string
  notificationUrl?: string
  statementDescriptor?: string
}

export async function createPreference(token: string, input: MpPreferenceInput) {
  const https = input.backUrl.startsWith("https://")
  const pref = await mp<{ id: string; init_point: string; sandbox_init_point?: string }>(token, "/checkout/preferences", {
    method: "POST",
    idempotencyKey: `pref-${input.orderId}`,
    body: {
      items: input.items.map((i) => ({ ...i, currency_id: "ARS" })),
      payer: { name: input.payer.name, email: input.payer.email },
      external_reference: input.orderId,
      back_urls: { success: input.backUrl, pending: input.backUrl, failure: input.backUrl },
      // Mercado Pago solo vuelve solo al sitio con URLs https (en producción).
      ...(https ? { auto_return: "approved" } : {}),
      ...(input.notificationUrl?.startsWith("https://") ? { notification_url: input.notificationUrl } : {}),
      ...(input.statementDescriptor ? { statement_descriptor: input.statementDescriptor.slice(0, 22) } : {}),
      metadata: { order_id: input.orderId },
    },
  })
  return { id: pref.id, url: isTestToken(token) ? pref.sandbox_init_point || pref.init_point : pref.init_point }
}

export type MpPayment = {
  id: number
  status: "pending" | "approved" | "authorized" | "in_process" | "in_mediation" | "rejected" | "cancelled" | "refunded" | "charged_back"
  status_detail: string
  external_reference: string | null
  transaction_amount: number
  currency_id: string
  payment_method_id: string
  payment_type_id: string
  installments: number
  date_approved: string | null
  payer?: { email?: string }
}

export const getPayment = (token: string, id: string) => mp<MpPayment>(token, `/v1/payments/${encodeURIComponent(id)}`)

/**
 * Firma de las notificaciones (x-signature: "ts=…,v1=…"). Si la tienda cargó
 * el secreto del webhook se exige; si no, igual se consulta el pago a la API,
 * así que una notificación falsa no puede marcar nada como pagado.
 */
export function validSignature(secret: string, headers: Headers, dataId: string) {
  const sig = headers.get("x-signature") ?? ""
  const requestId = headers.get("x-request-id") ?? ""
  const parts = Object.fromEntries(sig.split(",").map((kv) => kv.trim().split("=") as [string, string]))
  if (!parts.ts || !parts.v1) return false
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${parts.ts};`
  const expected = createHmac("sha256", secret).update(manifest).digest("hex")
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1))
  } catch {
    return false
  }
}
