import Link from "next/link"
import { ArrowRight, Check, MessageSquare, Package, Phone, Users } from "lucide-react"
import { storeFromParams, type HostParams } from "@/lib/page"
import { adminInquiries, adminProducts, dashboardStats } from "@/lib/admin-data"
import { formatDate } from "@/lib/utils"
import { WhatsappIcon } from "@/components/store/ui"
import { getCategories } from "@/lib/catalog"

export default async function Dashboard({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const [stats, inquiries, products] = await Promise.all([dashboardStats(store.id), adminInquiries(store.id), adminProducts(store.id)])
  const max = Math.max(1, ...stats.perDay.map((d) => d.value))
  const byId = new Map(products.map((p) => [p.id, p]))
  const noPhoto = products.filter((p) => p.active && !p.images.length).length
  // Primeros pasos de una tienda autogestionada: desaparece cuando está todo hecho.
  const categories = store.selfService ? await getCategories(store.id) : []
  const steps = store.selfService
    ? [
        { done: !!store.branding.logoUrl, label: "Subí tu logo y elegí tu color", href: "/admin/mi-tienda" },
        { done: !!store.contact.whatsapp, label: "Cargá tu WhatsApp y tus datos de contacto", href: "/admin/mi-tienda" },
        { done: categories.length > 0, label: "Creá tus categorías", href: "/admin/categorias" },
        { done: products.length > 0, label: "Cargá tu primer producto", href: "/admin/productos/nuevo" },
        { done: products.filter((p) => p.active).length >= 5, label: "Llegá a 5 productos publicados", href: "/admin/productos" },
      ]
    : []
  const pending = steps.filter((x) => !x.done).length
  const tiles = [
    { label: "Clics a WhatsApp", value: stats.whatsapp30, icon: <WhatsappIcon className="h-5 w-5" />, href: undefined },
    { label: "Consultas", value: stats.inquiries30, icon: <MessageSquare className="h-5 w-5" />, href: "/admin/consultas" },
    { label: "Llamadas", value: stats.phone30, icon: <Phone className="h-5 w-5" />, href: undefined },
    { label: "Productos activos", value: stats.products, icon: <Package className="h-5 w-5" />, href: "/admin/productos" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Hola 👋</h1>
          <p className="text-sm text-zinc-500">Así le fue a {store.name} en los últimos 30 días.</p>
        </div>
        {stats.newInquiries > 0 && (
          <Link href="/admin/consultas?estado=new" className="inline-flex h-11 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white">
            {stats.newInquiries} {stats.newInquiries === 1 ? "consulta nueva" : "consultas nuevas"} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      {pending > 0 && (
        <section className="rounded-xl bg-zinc-900 p-5 text-white md:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">Dejá tu tienda lista para vender</h2>
            <span className="text-sm text-white/60">{steps.length - pending} de {steps.length} listos</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div className="h-full rounded-full bg-[#ff5b2e]" style={{ width: `${((steps.length - pending) / steps.length) * 100}%` }} />
          </div>
          <ol className="mt-4 grid gap-1 sm:grid-cols-2">
            {steps.map((x) => (
              <li key={x.label}>
                <Link href={x.href} className={`flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm hover:bg-white/10 ${x.done ? "text-white/50 line-through" : ""}`}>
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${x.done ? "bg-emerald-500" : "ring-1 ring-white/40"}`}>{x.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}</span>
                  {x.label}
                  {!x.done && <ArrowRight className="ml-auto h-4 w-4 text-white/50" aria-hidden="true" />}
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => {
          const body = (
            <>
              <span className="text-zinc-400">{t.icon}</span>
              <span className="mt-3 block text-3xl font-bold tabular-nums">{t.value}</span>
              <span className="text-sm text-zinc-500">{t.label}</span>
            </>
          )
          return t.href ? (
            <Link key={t.label} href={t.href} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-200 hover:ring-zinc-400 md:p-5">{body}</Link>
          ) : (
            <div key={t.label} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-200 md:p-5">{body}</div>
          )
        })}
      </div>

      <section className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-200 md:p-6">
        <h2 className="font-semibold">Contactos por día</h2>
        <p className="text-sm text-zinc-500">WhatsApp, llamadas, emails y formularios.</p>
        <div className="mt-5 flex h-36 items-end gap-[3px]" role="img" aria-label={`Contactos de los últimos 30 días. Total: ${stats.perDay.reduce((a, b) => a + b.value, 0)}`}>
          {stats.perDay.map((d) => (
            <div key={d.day} className="group relative flex-1">
              <div className="w-full rounded-t bg-zinc-900 transition-colors group-hover:bg-zinc-600" style={{ height: `${Math.max(2, (d.value / max) * 136)}px`, opacity: d.value ? 1 : 0.15 }} />
              <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] text-white group-hover:block">
                {formatDate(d.day, { day: "numeric", month: "short" })}: {d.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-xl bg-white shadow-sm ring-1 ring-zinc-200">
          <div className="flex items-center justify-between p-4 md:p-5">
            <h2 className="font-semibold">Últimas consultas</h2>
            <Link href="/admin/consultas" className="text-sm font-semibold text-zinc-600 hover:text-zinc-900">Ver todas</Link>
          </div>
          {inquiries.length ? (
            <ul className="divide-y divide-zinc-100 border-t border-zinc-100">
              {inquiries.slice(0, 6).map((q) => (
                <li key={q.id}>
                  <Link href={`/admin/consultas/${q.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 md:px-5">
                    {q.status === "new" && <span className="h-2 w-2 shrink-0 rounded-full bg-red-600" aria-label="Nueva" />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{q.name}</span>
                      <span className="block truncate text-xs text-zinc-500">{q.subject || q.message}</span>
                    </span>
                    <span className="shrink-0 text-xs text-zinc-400">{formatDate(q.created_at, { day: "numeric", month: "short" })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-t border-zinc-100 p-5 text-sm text-zinc-500">Todavía no hay consultas.</p>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-200 md:p-5">
            <h2 className="font-semibold">Productos más consultados</h2>
            {stats.topProducts.length ? (
              <ol className="mt-3 space-y-2 text-sm">
                {stats.topProducts.map(([id, n]) => (
                  <li key={id} className="flex justify-between gap-3">
                    <Link href={`/admin/productos/${id}`} className="truncate hover:underline">{byId.get(id)?.name ?? "Producto eliminado"}</Link>
                    <span className="font-semibold tabular-nums">{n}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-sm text-zinc-500">Aparecen cuando la gente consulta desde la ficha.</p>
            )}
          </section>
          <section className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-200 md:p-5">
            <h2 className="font-semibold">Para mejorar tu tienda</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {noPhoto > 0 ? (
                <li><Link href="/admin/productos?filtro=sin-foto" className="text-amber-700 hover:underline">{noPhoto} productos sin foto</Link> · las fotos reales mejoran las ventas y el SEO.</li>
              ) : (
                <li className="text-emerald-700">✓ Todos los productos tienen foto.</li>
              )}
              <li className="flex items-center gap-2 text-zinc-600"><Users className="h-4 w-4" /> {stats.customers} clientes registrados</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
