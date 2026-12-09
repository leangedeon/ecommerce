import type { Metadata } from "next"
import Link from "next/link"
import { AlertTriangle, ArrowUpRight, CheckCircle2, Clock, Globe2, LayoutDashboard, Palette } from "lucide-react"
import { requireOwner } from "@/lib/auth"
import { ownerStore } from "@/lib/owners"
import { syncStoreBilling } from "@/lib/billing"
import { billingLabel, GRACE_DAYS, inGrace, isBillingBlocked } from "@/lib/billing-rules"
import { storeUrl } from "@/lib/hosts"
import { planById } from "@/lib/plans"
import { platform } from "@/lib/platform"
import { formatArs, plans } from "@/lib/plan-features"
import { formatDate } from "@/lib/utils"
import { landingFonts } from "@/lib/landing-fonts"
import { Logo } from "@/components/landing/logo"
import { CancelSubscription, OwnerLogout, PayButton } from "@/components/landing/account-actions"
import { cn } from "@/lib/utils"
import type { StoreRow } from "@/lib/types"

export const metadata: Metadata = { title: { absolute: `Mi cuenta · ${platform.name}` }, robots: { index: false, follow: false }, icons: { icon: "/icon.svg" } }
export const dynamic = "force-dynamic"

/**
 * Cuenta del dueño: estado de la tienda y del plan, pago, cambio de plan y
 * acceso al panel. Al volver de Mercado Pago (o con un pago en curso) sincroniza
 * con la API antes de mostrar.
 */
export default async function AccountPage({ searchParams }: { searchParams: Promise<{ pago?: string }> }) {
  const session = await requireOwner()
  const { pago } = await searchParams
  let row = await ownerStore(session.userId, session.storeId!)
  if (!row) {
    return (
      <Shell>
        <p className="text-lg">No encontramos tu tienda. Escribinos y lo resolvemos.</p>
      </Shell>
    )
  }

  // Sincroniza si vuelve del checkout, si hay un pago en curso o si hace más de 6 h que no se mira.
  const stale = !row.billing?.lastSyncAt || Date.now() - new Date(row.billing.lastSyncAt).getTime() > 6 * 3600_000
  if (row.billing_status !== "exempt" && (pago === "volver" || row.billing?.pendingPreapprovalId || stale)) {
    row = await syncStoreBilling(row.id).catch((e) => {
      console.error("[cuenta] sync", (e as Error).message)
      return row as StoreRow
    })
  }

  const url = storeUrl(row)
  const plan = planById(row.plan)
  const status = row.billing_status ?? "exempt"
  const blocked = isBillingBlocked(row)
  const grace = inGrace(row)
  const paidUntil = row.paid_until ? formatDate(row.paid_until, { day: "numeric", month: "long", year: "numeric" }) : null
  const pending = !!row.billing?.pendingPreapprovalId
  const pendingPlan = planById(row.billing?.pendingPlan ?? "")
  const live = !blocked && row.status !== "suspended"
  const firstName = session.name.split(" ")[0] || "Hola"
  // Los planes que se ofrecen, más el actual si ya no está en la oferta.
  const offered = plans.filter((p) => p.public || p.id === row.plan)

  return (
    <Shell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[var(--lp-muted)]">Hola, {firstName}</p>
          <h1 className="mt-1 text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-none tracking-[-0.035em]">{row.name}</h1>
          <a href={url} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1 text-lg text-[var(--lp-ink-2)] underline decoration-[var(--lp-line)] underline-offset-4 hover:decoration-[var(--lp-ink)]">
            {url.replace(/^https?:\/\//, "")} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <span className={cn("inline-flex items-center gap-2 rounded-full px-4 py-2 font-semibold", live ? "bg-[#dff5e7] text-[#145c33]" : "bg-[#fde7e1] text-[#8f2a14]")}>
          <span className={cn("h-2 w-2 rounded-full", live ? "bg-[#1f9d55]" : "bg-[#d4472b]")} />
          {live ? "Tienda online" : "Tienda pausada"}
        </span>
      </div>

      {/* Avisos de estado */}
      {pago === "volver" && pending && (
        <Notice tone="info" icon={<Clock className="h-5 w-5" />} title="Estamos esperando la confirmación de Mercado Pago">
          Puede tardar unos minutos (con pagos en efectivo, hasta que se acredite). Actualizá esta página en un rato: apenas se confirma, tu tienda se activa sola.
        </Notice>
      )}
      {pago === "volver" && !pending && !blocked && (
        <Notice tone="ok" icon={<CheckCircle2 className="h-5 w-5" />} title="¡Listo! Tu plan está activo">
          Ya podés entrar al panel y dejar tu tienda a tu gusto.
        </Notice>
      )}
      {pago === "error" && <Notice tone="warn" icon={<AlertTriangle className="h-5 w-5" />} title="No pudimos abrir Mercado Pago">Tu cuenta quedó creada. Probá de nuevo con el botón de pago.</Notice>}
      {blocked && status !== "pending" && (
        <Notice tone="warn" icon={<AlertTriangle className="h-5 w-5" />} title="Tu tienda está pausada por falta de pago">
          No se borró nada. Reactivá el plan y vuelve a estar online apenas se acredita.
        </Notice>
      )}
      {grace && (
        <Notice tone="warn" icon={<AlertTriangle className="h-5 w-5" />} title="No pudimos cobrar el plan">
          Tu tienda sigue online unos días más ({GRACE_DAYS} días de gracia). Revisá tu medio de pago en Mercado Pago o volvé a suscribirte para no perder ventas.
        </Notice>
      )}

      <div className="mt-10 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        {/* Panel */}
        <section className="relative overflow-hidden rounded-3xl bg-[var(--lp-ink)] p-7 text-white md:p-9">
          <div className="lp-grain-dark absolute inset-0" aria-hidden="true" />
          <div className="relative">
            <h2 className="text-2xl font-bold tracking-tight">Tu panel</h2>
            <p className="mt-1 text-white/65">Productos, pedidos, consultas y el diseño de tu tienda.</p>
            {live ? (
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <a href="/api/billing/panel" className="flex items-center gap-3 rounded-2xl bg-[var(--lp-accent)] p-5 font-semibold transition-transform hover:-translate-y-0.5">
                  <LayoutDashboard className="h-6 w-6" aria-hidden="true" /> Entrar al panel
                </a>
                <a href="/api/billing/panel?a=tienda" className="flex items-center gap-3 rounded-2xl bg-white/10 p-5 font-semibold ring-1 ring-white/15 transition-transform hover:-translate-y-0.5">
                  <Palette className="h-6 w-6" aria-hidden="true" /> Logo, colores y textos
                </a>
              </div>
            ) : (
              <p className="mt-8 rounded-2xl bg-white/10 p-5 text-white/80">{status === "pending" ? "Activá tu plan para publicar la tienda y entrar al panel." : "El panel se habilita de nuevo cuando se acredita el pago."}</p>
            )}
            <div className="mt-8 flex items-start gap-3 border-t border-white/10 pt-6 text-[15px] text-white/70">
              <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--lp-accent)]" aria-hidden="true" />
              <p>
                ¿Querés usar tu propio dominio (tunegocio.com.ar)?{" "}
                {platform.whatsapp ? (
                  <a href={`https://wa.me/${platform.whatsapp}?text=${encodeURIComponent(`Hola! Quiero conectar mi dominio a la tienda ${row.name} (${row.slug})`)}`} target="_blank" rel="noopener" className="font-semibold text-white underline underline-offset-4">Escribinos</a>
                ) : platform.email ? (
                  <a href={`mailto:${platform.email}?subject=${encodeURIComponent(`Dominio para ${row.name}`)}`} className="font-semibold text-white underline underline-offset-4">Escribinos</a>
                ) : (
                  "Escribinos"
                )}{" "}
                y lo conectamos sin costo.
              </p>
            </div>
          </div>
        </section>

        {/* Plan */}
        <section className="rounded-3xl bg-white p-7 ring-1 ring-[var(--lp-line)] md:p-9">
          <h2 className="text-2xl font-bold tracking-tight">Tu plan</h2>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold tracking-[-0.03em]">{plan?.name ?? "—"}</span>
            {plan && <span className="text-[var(--lp-muted)]">{plan.price === null ? "Precio acordado" : `${formatArs(plan.price)}/mes`}</span>}
          </p>
          <dl className="mt-6 space-y-3 text-[15px]">
            <div className="flex justify-between gap-4 border-b border-[var(--lp-line)] pb-3">
              <dt className="text-[var(--lp-muted)]">Estado</dt>
              <dd className="font-semibold">{blocked && status !== "pending" ? "Pausada por falta de pago" : billingLabel[status]}</dd>
            </div>
            {status !== "exempt" && (
              <div className="flex justify-between gap-4 border-b border-[var(--lp-line)] pb-3">
                <dt className="text-[var(--lp-muted)]">{status === "cancelled" ? "Online hasta" : "Próximo débito"}</dt>
                <dd className="font-semibold">{paidUntil ?? "—"}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--lp-muted)]">Medio de pago</dt>
              <dd className="font-semibold">Mercado Pago · débito automático</dd>
            </div>
          </dl>

          <div className="mt-8 space-y-3">
            {status === "exempt" ? (
              <p className="text-[15px] text-[var(--lp-muted)]">Tu plan lo gestionamos nosotros. Si querés cambiarlo, escribinos.</p>
            ) : status === "pending" || blocked || status === "cancelled" || status === "past_due" ? (
              <PayButton plan={row.billing?.pendingPlan || row.plan || "profesional"} label={status === "pending" ? "Pagar y publicar mi tienda" : "Reactivar mi plan"} />
            ) : null}
            {pending && <p className="text-sm text-[var(--lp-muted)]">Hay un pago {pendingPlan ? `del plan ${pendingPlan.name} ` : ""}esperando confirmación de Mercado Pago.</p>}
            {(status === "active" || (status === "past_due" && !blocked)) && <CancelSubscription until={paidUntil} />}
          </div>
        </section>
      </div>

      {/* Cambiar de plan */}
      {status !== "exempt" && status !== "pending" && (
        <section className="mt-14">
          <h2 className="text-2xl font-bold tracking-tight">Cambiar de plan</h2>
          <p className="mt-1 text-[var(--lp-muted)]">Autorizás el nuevo débito en Mercado Pago y el cambio se aplica al instante. El débito anterior se cancela solo.</p>
          <div className={cn("mt-6 grid gap-4", offered.length > 3 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3")}>
            {offered.map((p) => {
              const current = p.id === row.plan
              return (
                <div key={p.id} className={cn("flex flex-col rounded-3xl p-6", current ? "bg-[var(--lp-paper-2)] ring-2 ring-[var(--lp-ink)]" : "bg-white ring-1 ring-[var(--lp-line)]")}>
                  <p className="font-semibold">{p.name}</p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums tracking-tight">{p.price === null ? "A consultar" : <>{formatArs(p.price)}<span className="text-sm font-normal text-[var(--lp-muted)]">/mes</span></>}</p>
                  <p className="mt-2 flex-1 text-[15px] text-[var(--lp-muted)]">{p.tagline}</p>
                  {current ? (
                    <p className="mt-5 flex h-12 items-center justify-center rounded-full bg-white font-semibold text-[var(--lp-muted)]">Tu plan actual</p>
                  ) : p.price === null ? (
                    <a
                      href={platform.whatsapp ? `https://wa.me/${platform.whatsapp}?text=${encodeURIComponent(`Hola! Quiero pasar la tienda ${row.name} (${row.slug}) al plan ${p.name}`)}` : undefined}
                      target="_blank"
                      rel="noopener"
                      className="mt-5 flex h-12 items-center justify-center rounded-full bg-[var(--lp-wa)] font-semibold text-[#0b3d1f]"
                    >
                      Hablemos por WhatsApp
                    </a>
                  ) : (
                    <PayButton plan={p.id} label={p.price > (plan?.price ?? 0) ? `Pasar a ${p.name}` : `Cambiar a ${p.name}`} variant={p.price > (plan?.price ?? 0) ? "dark" : "light"} className="mt-5" />
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn("lp min-h-dvh", landingFonts)}>
      <header className="border-b border-[var(--lp-line)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
          <Link href="/" aria-label="Inicio"><Logo /></Link>
          <OwnerLogout />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-10 md:px-8 md:pt-14">{children}</main>
    </div>
  )
}

function Notice({ tone, icon, title, children }: { tone: "ok" | "warn" | "info"; icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div role="status" className={cn("mt-8 flex gap-4 rounded-2xl p-5", tone === "ok" && "bg-[#dff5e7] text-[#145c33]", tone === "warn" && "bg-[#fde7e1] text-[#8f2a14]", tone === "info" && "bg-[#e3f2fb] text-[#0c4a6e]")}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-[15px] opacity-90">{children}</p>
      </div>
    </div>
  )
}
