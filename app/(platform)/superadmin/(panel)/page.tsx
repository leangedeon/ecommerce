import Link from "next/link"
import { ExternalLink, Plus } from "lucide-react"
import { listStoreRows } from "@/lib/stores"
import { storeUrl } from "@/lib/hosts"
import { db, T } from "@/lib/db"
import { readableOn } from "@/lib/theme"
import { effectiveSales, planById } from "@/lib/plans"
import { Badge, EmptyState, LinkButton, PageHeader } from "@/components/admin/ui"
import { ImpersonateButton } from "@/components/admin/impersonate-button"
import { billingLabel, billingTone, isBillingBlocked } from "@/lib/billing-rules"

const statusTone = { active: "green", draft: "amber", suspended: "red" } as const
const statusLabel = { active: "Activa", draft: "Borrador", suspended: "Suspendida" }
const modeLabel = { catalog: "Catálogo + WhatsApp", cart: "Carrito", mercadopago: "Mercado Pago" }

export default async function StoresPage() {
  const stores = await listStoreRows()
  const since = new Date(Date.now() - 30 * 86400_000).toISOString()
  const [{ data: inq }, { data: ev }, { data: prods }] = await Promise.all([
    db().from(T.inquiries).select("store_id").gte("created_at", since),
    db().from(T.events).select("store_id").eq("type", "whatsapp_click").gte("created_at", since),
    db().from(T.products).select("store_id").eq("active", true),
  ])
  const tally = (rows: { store_id: string }[] | null) => (rows ?? []).reduce<Record<string, number>>((a, r) => ({ ...a, [r.store_id]: (a[r.store_id] ?? 0) + 1 }), {})
  const [inqBy, waBy, prodBy] = [tally(inq), tally(ev), tally(prods)]

  return (
    <>
      <PageHeader title="Tiendas" lead={`${stores.length} clientes en la plataforma`} actions={<LinkButton href="/superadmin/tiendas/nueva"><Plus className="h-4 w-4" /> Nueva tienda</LinkButton>} />
      {stores.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {stores.map((s) => {
            const url = storeUrl(s)
            const colors = (s.branding as { colors?: { primary?: string; dark?: string } }).colors
            return (
              <article key={s.id} className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-zinc-200">
                <div className="flex h-16 items-center gap-3 px-4" style={{ background: colors?.dark ?? "#18181b" }}>
                  <span className="grid h-9 w-9 place-items-center rounded-lg text-sm font-bold" style={{ background: colors?.primary ?? "#fff", color: colors?.dark ?? "#18181b" }}>{s.name[0]}</span>
                  <span className="truncate font-bold" style={{ color: readableOn(colors?.dark ?? "#18181b") }}>{s.name}</span>
                  <span className="ml-auto"><Badge tone={statusTone[s.status]}>{statusLabel[s.status]}</Badge></span>
                </div>
                <div className="flex-1 space-y-3 p-4">
                  <a href={url} target="_blank" rel="noopener" className="flex items-center gap-1 truncate text-sm text-zinc-600 hover:underline">
                    {url.replace(/^https?:\/\//, "")} <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                  <dl className="grid grid-cols-3 gap-2 text-center">
                    {[["Productos", prodBy[s.id] ?? 0], ["Consultas", inqBy[s.id] ?? 0], ["WhatsApp", waBy[s.id] ?? 0]].map(([k, v]) => (
                      <div key={k} className="rounded-lg bg-zinc-50 py-2"><dd className="text-lg font-bold tabular-nums">{v}</dd><dt className="text-[11px] text-zinc-500">{k}</dt></div>
                    ))}
                  </dl>
                  {s.billing_status && s.billing_status !== "exempt" && (
                    <p className="flex flex-wrap items-center gap-1.5 text-xs">
                      <Badge tone={isBillingBlocked(s) ? "red" : billingTone[s.billing_status]}>{isBillingBlocked(s) ? "Bloqueada · impaga" : billingLabel[s.billing_status]}</Badge>
                      {s.paid_until && <span className="text-zinc-500">hasta {new Date(s.paid_until).toLocaleDateString("es-AR")}</span>}
                    </p>
                  )}
                  <p className="text-xs text-zinc-500">{modeLabel[effectiveSales(s.plan, s.sales_mode)]}{s.plan ? ` · Plan ${planById(s.plan)?.name ?? s.plan}` : ""} · últimos 30 días</p>
                </div>
                <div className="grid grid-cols-3 border-t border-zinc-100">
                  <Link href={`/superadmin/tiendas/${s.id}`} className="flex h-12 items-center justify-center text-sm font-semibold hover:bg-zinc-50">Configurar</Link>
                  <ImpersonateButton storeId={s.id} className="border-l border-zinc-100" />
                  <a href={url} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-1.5 border-l border-zinc-100 text-sm font-semibold hover:bg-zinc-50">
                    Ver sitio <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <EmptyState title="Todavía no hay tiendas" text="Creá la primera: en 2 minutos tiene su sitio en un subdominio." action={<LinkButton href="/superadmin/tiendas/nueva">Crear tienda</LinkButton>} />
      )}
    </>
  )
}
