import type { BillingStatus, StoreRow } from "@/lib/types"

/**
 * Reglas del cobro del plan. Sin dependencias de servidor: las usan
 * normalizeStore, el superadmin y la página de la cuenta.
 *
 * Una tienda autogestionada se bloquea (sitio y panel) cuando no tiene un
 * período pago vigente. Se dan unos días de gracia después del vencimiento
 * porque Mercado Pago reintenta el débito varios días antes de darlo por fallido.
 */
export const GRACE_DAYS = 3
const DAY = 86_400_000

type Billable = Pick<StoreRow, "billing_status" | "paid_until">

export function isBillingBlocked(row: Billable, now = Date.now()): boolean {
  const status = row.billing_status ?? "exempt"
  if (status === "exempt") return false
  if (!row.paid_until) return true
  return new Date(row.paid_until).getTime() + GRACE_DAYS * DAY < now
}

/** Vencido pero todavía dentro de los días de gracia. */
export function inGrace(row: Billable, now = Date.now()): boolean {
  if ((row.billing_status ?? "exempt") === "exempt" || !row.paid_until) return false
  const t = new Date(row.paid_until).getTime()
  return t < now && t + GRACE_DAYS * DAY >= now
}

export const billingLabel: Record<BillingStatus, string> = {
  exempt: "Sin cobro automático",
  pending: "Pago pendiente",
  active: "Al día",
  past_due: "Pago vencido",
  cancelled: "Suscripción cancelada",
}

export const billingTone: Record<BillingStatus, "zinc" | "green" | "amber" | "red" | "blue"> = {
  exempt: "zinc",
  pending: "amber",
  active: "green",
  past_due: "red",
  cancelled: "amber",
}

/** Suma un mes calendario (mismo día del mes siguiente). */
export function addMonth(from: Date): Date {
  const d = new Date(from)
  d.setMonth(d.getMonth() + 1)
  return d
}
