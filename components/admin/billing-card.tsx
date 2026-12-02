"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { extendPaidUntil, setBillingExempt, syncBillingNow } from "@/lib/actions/platform"
import { billingLabel, billingTone, GRACE_DAYS } from "@/lib/billing-rules"
import type { BillingInfo, BillingStatus } from "@/lib/types"
import { formatDate } from "@/lib/utils"
import { Badge, Button, Card, Input } from "@/components/admin/ui"

/** Estado del cobro del plan de una tienda, en el superadmin. */
export function BillingCard({ storeId, status, paidUntil, billing, owner, blocked }: { storeId: string; status: BillingStatus; paidUntil: string | null; billing: BillingInfo; owner: { name: string; email: string } | null; blocked: boolean }) {
  const router = useRouter()
  const [busy, start] = useTransition()
  const [msg, setMsg] = useState("")
  const [until, setUntil] = useState(paidUntil?.slice(0, 10) ?? "")
  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, ok: string) =>
    start(async () => {
      const r = await fn()
      setMsg(r.ok ? ok : (r.error ?? "Error"))
      router.refresh()
    })

  return (
    <Card title="Cobro del plan" description={`Suscripción mensual con Mercado Pago. Se bloquea ${GRACE_DAYS} días después de vencer.`}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={billingTone[status]}>{billingLabel[status]}</Badge>
        {blocked && <Badge tone="red">Bloqueada por falta de pago</Badge>}
        {billing.status && <span className="text-xs text-zinc-500">MP: {billing.status}</span>}
      </div>
      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        <div><dt className="text-zinc-500">Pago hasta</dt><dd className="font-medium">{paidUntil ? formatDate(paidUntil) : "—"}</dd></div>
        <div><dt className="text-zinc-500">Dueño</dt><dd className="font-medium">{owner ? `${owner.name} · ${owner.email}` : "—"}</dd></div>
        <div><dt className="text-zinc-500">Suscripción</dt><dd className="truncate font-mono text-xs">{billing.preapprovalId ?? "—"}</dd></div>
        <div><dt className="text-zinc-500">Última sincronización</dt><dd className="font-medium">{billing.lastSyncAt ? formatDate(billing.lastSyncAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"}</dd></div>
      </dl>
      <div className="mt-4 flex flex-wrap items-end gap-2">
        {status === "exempt" ? (
          <Button type="button" variant="secondary" loading={busy} onClick={() => act(() => setBillingExempt(storeId, false), "Ahora depende del pago.")}>Exigir pago</Button>
        ) : (
          <>
            <Button type="button" variant="secondary" loading={busy} onClick={() => act(() => syncBillingNow(storeId), "Sincronizada con Mercado Pago.")}>Sincronizar con MP</Button>
            <Button type="button" variant="secondary" loading={busy} onClick={() => act(() => setBillingExempt(storeId, true), "Sin cobro automático: no se bloquea más.")}>Eximir de pago</Button>
          </>
        )}
        <label className="flex items-end gap-2">
          <span className="sr-only">Pago hasta</span>
          <Input type="date" value={until} onChange={(e) => setUntil(e.target.value)} className="w-40" />
          <Button type="button" variant="secondary" loading={busy} disabled={!until} onClick={() => act(() => extendPaidUntil(storeId, `${until}T23:59:59-03:00`), "Fecha actualizada.")}>Marcar pago hasta</Button>
        </label>
      </div>
      {msg && <p role="status" className="mt-3 text-sm text-zinc-600">{msg}</p>}
      {!!billing.history?.length && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-zinc-500">Historial</summary>
          <ul className="mt-2 space-y-1">
            {billing.history.map((h, i) => (
              <li key={i} className="text-zinc-600"><span className="tabular-nums text-zinc-400">{formatDate(h.at, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span> · {h.event}{h.detail ? ` · ${h.detail}` : ""}</li>
            ))}
          </ul>
        </details>
      )}
    </Card>
  )
}
