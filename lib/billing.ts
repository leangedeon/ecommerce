import "server-only"
import { db, T } from "@/lib/db"
import { invalidateStore } from "@/lib/cache"
import { planById, type PlanId } from "@/lib/plans"
import { platform, platformUrl } from "@/lib/platform"
import { addMonth, isBillingBlocked } from "@/lib/billing-rules"
import { sendPlatformMail, platformMailLayout } from "@/lib/mailer"
import { storeUrl } from "@/lib/hosts"
import type { BillingInfo, BillingStatus, StoreRow } from "@/lib/types"

/**
 * Cobro del plan de cada tienda con una suscripción de Mercado Pago
 * (preapproval, débito automático mensual). Usa la cuenta de Mercado Pago de
 * la plataforma (la misma que agendai / mensajito.app), no la de la tienda.
 *
 * Fuente de verdad: la API de Mercado Pago. El estado se sincroniza
 *  - al volver del checkout (/cuenta),
 *  - por webhook (/api/billing/webhook), si la cuenta de MP lo tiene apuntado acá,
 *  - y todos los días por cron (/api/cron/billing), que además bloquea las vencidas.
 */

const API = "https://api.mercadopago.com"

function token(): string {
  const test = process.env.MP_TEST_MODE === "true"
  const t = test ? process.env.MP_ACCESS_TOKEN_TEST : process.env.MP_ACCESS_TOKEN
  if (!t) throw new Error(test ? "Falta MP_ACCESS_TOKEN_TEST" : "Falta MP_ACCESS_TOKEN")
  return t
}

async function mp<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const r = await fetch(`${API}${path}`, {
    method: init?.method ?? "GET",
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  })
  const text = await r.text()
  let data: Record<string, unknown> = {}
  try {
    data = JSON.parse(text)
  } catch {
    /* respuesta no-JSON */
  }
  if (!r.ok) throw new Error(`Mercado Pago: ${String(data.message || data.error || text || r.status)}`)
  return data as T
}

/**
 * external_reference de la suscripción: "tienda:<storeId>:<planId>".
 * El prefijo la distingue de las de mensajito.app (que comparten la cuenta de
 * MP): su webhook la ignora porque el plan no existe allá.
 */
const ref = (storeId: string, planId: string) => `tienda:${storeId}:${planId}`
export function parseRef(r: string | null | undefined): { storeId: string; planId: PlanId } | null {
  const [kind, storeId, planId] = (r ?? "").split(":")
  if (kind !== "tienda" || !/^[0-9a-f-]{36}$/.test(storeId ?? "") || !planById(planId ?? "")) return null
  return { storeId, planId: planId as PlanId }
}

export type Preapproval = {
  id: string
  status: "pending" | "authorized" | "paused" | "cancelled" | string
  external_reference?: string
  next_payment_date?: string
  payer_email?: string
  auto_recurring?: { transaction_amount?: number }
  summarized?: { last_charged_date?: string | null; charged_quantity?: number | null; semaphore?: string | null }
}

export const getPreapproval = (id: string) => mp<Preapproval>(`/preapproval/${encodeURIComponent(id)}`)

export async function cancelPreapproval(id: string) {
  try {
    await mp(`/preapproval/${encodeURIComponent(id)}`, { method: "PUT", body: { status: "cancelled" } })
    return true
  } catch (e) {
    console.error("[billing] no se pudo cancelar", id, (e as Error).message)
    return false
  }
}

/** Para resolver a qué tienda corresponde un cobro recurrente (webhook). */
export const getAuthorizedPayment = (id: string) => mp<{ id: number; preapproval_id?: string; status?: string; payment?: { status?: string } }>(`/authorized_payments/${encodeURIComponent(id)}`)

/* ------------------------------------------------------------------ */

async function loadRow(storeId: string) {
  const { data, error } = await db().from(T.stores).select("*").eq("id", storeId).single()
  if (error) throw error
  return data as StoreRow
}

const log = (b: BillingInfo, event: string, detail?: string): BillingInfo => ({
  ...b,
  history: [{ at: new Date().toISOString(), event, ...(detail ? { detail } : {}) }, ...(b.history ?? [])].slice(0, 30),
})

/**
 * Mercado Pago solo acepta back_url https. En local (http://localhost) vuelve a
 * la sección de suscripciones de Mercado Pago; al entrar a /cuenta se sincroniza
 * igual porque queda la suscripción pendiente guardada.
 */
function backUrl() {
  const base = platformUrl()
  return base.startsWith("https://") ? `${base}/cuenta?pago=volver` : "https://www.mercadopago.com.ar/subscriptions"
}

/**
 * En modo prueba Mercado Pago solo acepta pagadores de prueba (…@testuser.com):
 * se usa MP_TEST_PAYER_EMAIL, que es el usuario comprador de prueba con el que
 * se entra al checkout.
 */
function payerFor(email: string) {
  if (process.env.MP_TEST_MODE !== "true") return email
  return process.env.MP_TEST_PAYER_EMAIL || "test_user_123456789@testuser.com"
}

/**
 * Crea la suscripción en Mercado Pago y devuelve el link de pago. Sirve para el
 * primer pago, para reactivar una tienda vencida y para cambiar de plan: la
 * suscripción nueva queda "pendiente" y recién reemplaza a la vigente cuando
 * Mercado Pago la autoriza.
 */
export async function startSubscription(storeId: string, planId: PlanId, payerEmail: string) {
  const plan = planById(planId)
  if (!plan) throw new Error("Plan inválido")
  if (plan.price === null) throw new Error("El plan no tiene precio fijo: no se cobra con débito automático")
  const row = await loadRow(storeId)

  const pre = await mp<{ id: string; init_point: string }>("/preapproval", {
    method: "POST",
    body: {
      reason: `${platform.name} · Plan ${plan.name} · ${row.name}`.slice(0, 120),
      external_reference: ref(storeId, planId),
      payer_email: payerFor(payerEmail),
      auto_recurring: { frequency: 1, frequency_type: "months", transaction_amount: plan.price, currency_id: "ARS" },
      back_url: backUrl(),
      status: "pending",
    },
  })

  // Si había otra pendiente sin autorizar (cambió de idea), se descarta.
  const prev = row.billing ?? {}
  if (prev.pendingPreapprovalId && prev.pendingPreapprovalId !== pre.id) await cancelPreapproval(prev.pendingPreapprovalId)
  const billing = log({ ...prev, pendingPreapprovalId: pre.id, pendingPlan: planId }, "checkout", `Plan ${plan.name}`)
  await db().from(T.stores).update({ billing, updated_at: new Date().toISOString() }).eq("id", storeId)
  return pre.init_point
}

/**
 * Trae el estado de las suscripciones de la tienda desde Mercado Pago y
 * actualiza plan, vencimiento y estado. Es idempotente: se puede llamar cuantas
 * veces haga falta.
 */
export async function syncStoreBilling(storeId: string): Promise<StoreRow> {
  const row = await loadRow(storeId)
  if ((row.billing_status ?? "exempt") === "exempt") return row

  let billing: BillingInfo = { ...(row.billing ?? {}) }
  let plan = row.plan
  let paidUntil = row.paid_until ? new Date(row.paid_until) : null
  const extend = (d: Date | null) => {
    if (d && !Number.isNaN(d.getTime()) && (!paidUntil || d > paidUntil)) paidUntil = d
  }
  const fromCharge = (p: Preapproval) => {
    const last = p.summarized?.last_charged_date
    if (last) {
      billing.lastChargeAt = last
      extend(addMonth(new Date(last)))
    }
  }

  // 1. Suscripción nueva (primer pago, reactivación o cambio de plan).
  if (billing.pendingPreapprovalId) {
    const p = await getPreapproval(billing.pendingPreapprovalId).catch(() => null)
    const r = parseRef(p?.external_reference)
    if (p && r && r.storeId === storeId && p.status === "authorized") {
      const old = billing.preapprovalId
      if (old && old !== p.id) await cancelPreapproval(old)
      if (r.planId !== plan) billing = log(billing, "plan", `${planById(plan)?.name ?? (plan || "—")} → ${planById(r.planId)?.name}`)
      plan = r.planId
      billing = log({ ...billing, preapprovalId: p.id, pendingPreapprovalId: undefined, pendingPlan: undefined }, "authorized", `Plan ${planById(r.planId)?.name}`)
      // Recién autorizada: el primer débito sale en el momento.
      extend(p.next_payment_date ? new Date(p.next_payment_date) : null)
      fromCharge(p)
    } else if (p && (p.status === "cancelled" || !r)) {
      billing = { ...billing, pendingPreapprovalId: undefined, pendingPlan: undefined }
    }
  }

  // 2. Suscripción vigente.
  let subStatus = billing.status
  if (billing.preapprovalId) {
    const p = await getPreapproval(billing.preapprovalId).catch(() => null)
    if (p) {
      if (p.status !== subStatus) billing = log(billing, `status:${p.status}`)
      subStatus = p.status
      if (p.status === "authorized") {
        fromCharge(p)
        // Si Mercado Pago ya programó el próximo débito, el período actual está cubierto hasta ahí.
        if (p.summarized?.last_charged_date) extend(p.next_payment_date ? new Date(p.next_payment_date) : null)
      }
    }
  }
  billing.status = subStatus
  billing.lastSyncAt = new Date().toISOString()

  const now = Date.now()
  const paid = paidUntil && (paidUntil as Date).getTime() > now
  const billing_status: BillingStatus =
    subStatus === "cancelled" || subStatus === "paused" ? "cancelled" : !billing.preapprovalId && !paidUntil ? "pending" : paid ? "active" : "past_due"

  const update: Partial<StoreRow> & Record<string, unknown> = {
    billing,
    billing_status,
    paid_until: paidUntil ? (paidUntil as Date).toISOString() : null,
    updated_at: new Date().toISOString(),
  }
  if (plan !== row.plan) {
    update.plan = plan
    const p = planById(plan)
    if (p) update.modules = p.modules
  }
  // Primera vez que paga: la tienda pasa de borrador a publicada.
  if (row.status === "draft" && paid) update.status = "active"

  // billing.blocked guarda el último estado aplicado: el vencimiento ocurre por
  // el paso del tiempo, sin que cambie ninguna fila, y hay que invalidar la caché igual.
  const wasBlocked = billing.blocked ?? isBillingBlocked(row)
  const blocked = isBillingBlocked({ billing_status, paid_until: update.paid_until as string | null })
  billing.blocked = blocked

  const { data, error } = await db().from(T.stores).update(update).eq("id", storeId).select("*").single()
  if (error) throw error
  const next = data as StoreRow

  if (wasBlocked !== blocked || plan !== row.plan || update.status !== undefined) invalidateStore(storeId, { settings: true })
  if (!wasBlocked && blocked) await notifyBlocked(next).catch((e) => console.error("[billing] aviso", e))
  if (wasBlocked && !blocked) await notifyActivated(next).catch((e) => console.error("[billing] aviso", e))
  return next
}

/** Cancela el débito automático. La tienda sigue online hasta el fin del período pago. */
export async function cancelSubscription(storeId: string) {
  const row = await loadRow(storeId)
  const b = row.billing ?? {}
  if (b.preapprovalId) await cancelPreapproval(b.preapprovalId)
  if (b.pendingPreapprovalId) await cancelPreapproval(b.pendingPreapprovalId)
  const billing = log({ ...b, status: "cancelled", pendingPreapprovalId: undefined, pendingPlan: undefined }, "cancelled", "Cancelada por el dueño")
  await db().from(T.stores).update({ billing, billing_status: "cancelled", updated_at: new Date().toISOString() }).eq("id", storeId)
}

/* ------------------------------- Avisos ------------------------------- */

async function ownerOf(row: StoreRow) {
  if (!row.owner_user_id) return null
  const { data } = await db().from(T.users).select("email, name").eq("id", row.owner_user_id).maybeSingle()
  return data as { email: string; name: string } | null
}

async function notifyBlocked(row: StoreRow) {
  const owner = await ownerOf(row)
  if (!owner) return
  await sendPlatformMail({
    to: owner.email,
    subject: `Tu tienda ${row.name} quedó pausada`,
    html: platformMailLayout({
      title: "Tu tienda está pausada",
      body: `<p>Hola ${owner.name.split(" ")[0] || ""}, no pudimos cobrar el plan de <strong>${row.name}</strong> y la tienda dejó de mostrarse.</p>
<p>Tus productos y tu configuración están intactos: en cuanto se acredite el pago vuelve a estar online.</p>`,
      cta: { label: "Regularizar el pago", href: `${platformUrl()}/cuenta` },
    }),
  })
}

async function notifyActivated(row: StoreRow) {
  const owner = await ownerOf(row)
  if (!owner) return
  await sendPlatformMail({
    to: owner.email,
    subject: `¡${row.name} está activa!`,
    html: platformMailLayout({
      title: "Pago acreditado ✅",
      body: `<p>Hola ${owner.name.split(" ")[0] || ""}, ya tenés activo el plan <strong>${planById(row.plan)?.name ?? row.plan}</strong>.</p>
<p>Tu tienda está en <a href="${storeUrl(row)}">${storeUrl(row).replace(/^https?:\/\//, "")}</a>. Entrá a tu cuenta para cargar productos y personalizarla.</p>`,
      cta: { label: "Ir a mi cuenta", href: `${platformUrl()}/cuenta` },
    }),
  })
}
