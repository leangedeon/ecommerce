import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { storeFromParams, type HostParams } from "@/lib/page"
import { adminOrders } from "@/lib/admin-data"
import { formatDate, formatPrice } from "@/lib/utils"
import { orderStatusLabel, paymentStatusLabel } from "@/lib/checkout"
import { Badge, EmptyState, LinkButton, PageHeader } from "@/components/admin/ui"
import type { OrderRow } from "@/lib/orders"

const statusTone = { pending: "amber", confirmed: "blue", paid: "green", shipped: "blue", delivered: "zinc", cancelled: "red" } as const
const payTone = (s: string) => (s === "approved" ? "green" : s === "rejected" || s === "cancelled" ? "red" : s === "none" ? "zinc" : "amber")

const filters = [
  { id: "", label: "Todos" },
  { id: "pending", label: "Pendientes" },
  { id: "paid", label: "Pagados" },
  { id: "confirmed", label: "Confirmados" },
  { id: "shipped", label: "Enviados" },
  { id: "delivered", label: "Entregados" },
  { id: "cancelled", label: "Cancelados" },
]

export default async function OrdersAdmin({ params, searchParams }: { params: HostParams; searchParams: Promise<{ estado?: string }> }) {
  const store = await storeFromParams(params)
  const { estado = "" } = await searchParams
  const all = (await adminOrders(store.id)) as unknown as OrderRow[]
  const orders = estado ? all.filter((o) => o.status === estado) : all
  const count = (id: string) => (id ? all.filter((o) => o.status === id).length : all.length)

  return (
    <>
      <PageHeader title="Pedidos" lead={all.length ? `${all.length} pedidos` : undefined} actions={store.salesMode !== "catalog" ? <LinkButton href="/admin/ventas" variant="secondary">Cobros y envíos</LinkButton> : undefined} />
      {store.salesMode === "catalog" && (
        <div className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          Tu tienda está en modo <b>catálogo + WhatsApp</b>: las ventas se cierran por WhatsApp y las consultas llegan a <a href="/admin/consultas" className="underline">Consultas</a>. Cuando se habilite el carrito, los pedidos aparecen acá.
        </div>
      )}
      {all.length > 0 && (
        <nav aria-label="Filtrar por estado" className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
          {filters.map((f) => (
            <Link key={f.id} href={f.id ? `?estado=${f.id}` : "?"} aria-current={estado === f.id ? "page" : undefined} className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium ring-1 ${estado === f.id ? "bg-zinc-900 text-white ring-zinc-900" : "bg-white text-zinc-600 ring-zinc-200 hover:ring-zinc-400"}`}>
              {f.label} <span className="tabular-nums opacity-60">{count(f.id)}</span>
            </Link>
          ))}
        </nav>
      )}
      {orders.length ? (
        <ul className="divide-y divide-zinc-100 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-zinc-200">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/pedidos/${o.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-zinc-50">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-mono text-sm font-bold">#{o.number}</span>
                    <span className="truncate font-medium">{o.customer?.name ?? "Cliente"}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                    <span>{formatDate(o.created_at)}</span>
                    <span>· {o.shipping?.label}</span>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                  <span className="font-semibold tabular-nums">{formatPrice(Number(o.total), o.currency as "ARS")}</span>
                  <div className="flex gap-1.5">
                    {o.payment?.provider === "mercadopago" && <Badge tone={payTone(o.payment.status)}>{paymentStatusLabel[o.payment.status] ?? o.payment.status}</Badge>}
                    <Badge tone={statusTone[o.status]}>{orderStatusLabel[o.status]}</Badge>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title={estado ? "No hay pedidos con ese estado" : "Todavía no hay pedidos"} text={estado ? undefined : store.salesMode !== "catalog" ? "Cuando alguien compre desde la web, el pedido aparece acá y te llega un email." : undefined} />
      )}
    </>
  )
}
