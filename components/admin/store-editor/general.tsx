"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import type { SalesMode, StoreStatus } from "@/lib/types"
import { deleteStore } from "@/lib/actions/platform"
import { slugify } from "@/lib/utils"
import { planById, plans } from "@/lib/plans"
import { Button, Card, Field, Input, Select, TextField } from "@/components/admin/ui"

export type General = { name: string; legalName: string; slug: string; customDomain: string; status: StoreStatus; salesMode: SalesMode; plan: string; notes: string }

export function GeneralTab({ value: v, onChange, storeId, hostSuffix, onApplyPlan }: { value: General; onChange: (v: General) => void; storeId: string; hostSuffix: string; onApplyPlan?: (planId: string) => Promise<{ ok?: string; error?: string }> }) {
  const set = <K extends keyof General>(k: K, x: General[K]) => onChange({ ...v, [k]: x })
  const [applying, startApply] = useTransition()
  const [applied, setApplied] = useState<{ ok?: string; error?: string }>({})
  return (
    <div className="space-y-6">
      <Card title="Identidad">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Nombre comercial" value={v.name} onChange={(x) => set("name", x)} required />
          <TextField label="Razón social" value={v.legalName} onChange={(x) => set("legalName", x)} />
        </div>
      </Card>
      <Card title="Dominio" description="El sitio responde en el subdominio y en el dominio propio. La URL canónica (SEO) es el dominio propio si está cargado.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Subdominio" hint={`${v.slug}${hostSuffix}`} value={v.slug} onChange={(x) => set("slug", slugify(x))} required />
          <TextField label="Dominio propio" hint="Sin https ni www. Apuntá el DNS (CNAME / A) al hosting." value={v.customDomain} onChange={(x) => set("customDomain", x)} placeholder="reyma.com.ar" />
        </div>
      </Card>
      <Card title="Estado">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Estado de la tienda" hint="Borrador: visible pero sin indexar en Google. Suspendida: el sitio no responde.">
            {(id) => (
              <Select id={id} value={v.status} onChange={(e) => set("status", e.target.value as StoreStatus)}>
                <option value="draft">Borrador</option>
                <option value="active">Activa</option>
                <option value="suspended">Suspendida</option>
              </Select>
            )}
          </Field>
          <Field label="Plan" hint={planById(v.plan) ? `${planById(v.plan)!.limits.products} · ${planById(v.plan)!.limits.admins}` : "Elegí el plan contratado."}>
            {(id) => (
              <Select id={id} value={v.plan} onChange={(e) => { set("plan", e.target.value); setApplied({}) }}>
                <option value="">Sin plan</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.price === null ? "a consultar" : `$${p.price.toLocaleString("es-AR")} / mes`}{p.public ? "" : " (fuera de la oferta)"}
                  </option>
                ))}
                {v.plan && !planById(v.plan) && <option value={v.plan}>{v.plan}</option>}
              </Select>
            )}
          </Field>
        </div>
        {planById(v.plan) && onApplyPlan && (
          <div className="mt-3 rounded-lg bg-zinc-50 p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-zinc-600">Guarda el plan {planById(v.plan)!.name} y prende o apaga los módulos que incluye. El diseño se ajusta solo.</span>
              <Button type="button" size="sm" variant="secondary" loading={applying} onClick={() => startApply(async () => setApplied(await onApplyPlan(v.plan)))}>
                Aplicar plan
              </Button>
            </div>
            {(applied.ok || applied.error) && (
              <p role="status" className={`mt-2 font-medium ${applied.error ? "text-red-600" : "text-emerald-700"}`}>{applied.error ?? applied.ok}</p>
            )}
          </div>
        )}
        <div className="mt-4">
          <TextField label="Notas internas" hint="Solo las ves vos." value={v.notes} onChange={(x) => set("notes", x)} multiline={3} />
        </div>
      </Card>
      <DangerZone storeId={storeId} slug={v.slug} />
    </div>
  )
}

function DangerZone({ storeId, slug }: { storeId: string; slug: string }) {
  const router = useRouter()
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [pending, start] = useTransition()
  return (
    <Card title="Eliminar tienda" description="Borra la tienda con todos sus productos, consultas, usuarios y clientes. No se puede deshacer." className="ring-red-200">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field label={`Escribí "${slug}" para confirmar`} className="flex-1">
          {(id) => <Input id={id} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />}
        </Field>
        <Button
          type="button"
          variant="danger"
          disabled={confirm !== slug}
          loading={pending}
          onClick={() =>
            start(async () => {
              const r = await deleteStore(storeId, confirm)
              if (!r.ok) return setError(r.error)
              router.replace("/superadmin")
            })
          }
        >
          Eliminar definitivamente
        </Button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </Card>
  )
}
