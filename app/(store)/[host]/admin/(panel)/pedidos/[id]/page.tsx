import { notFound } from "next/navigation"
import { Mail, MapPin, Phone } from "lucide-react"
import { storeFromParams, type HostParams } from "@/lib/page"
import { db, T } from "@/lib/db"
import { getOrderItems, type OrderRow } from "@/lib/orders"
import { paymentStatusLabel, shippingText } from "@/lib/checkout"
import { formatDate, formatPrice } from "@/lib/utils"
import { Badge, Card, PageHeader } from "@/components/admin/ui"
import { OrderStatusSelect } from "@/components/admin/order-status"
import { OrderNotes } from "@/components/admin/order-notes"

export default async function OrderDetail({ params }: { params: Promise<{ host: string; id: string }> }) {
  const { id } = await params
  const store = await storeFromParams(params as unknown as HostParams)
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const { data } = await db().from(T.orders).select("*").eq("id", id).eq("store_id", store.id).maybeSingle()
  if (!data) notFound()
  const o = data as OrderRow & { payment: OrderRow["payment"] & { staffNotes?: string; note?: string } }
  const items = await getOrderItems(o.id)
  const c = o.customer
  const address = [o.shipping.street, o.shipping.city, o.shipping.province, o.shipping.postalCode].filter(Boolean).join(", ")
  const wa = c.phone.replace(/\D/g, "")
  const pay = o.payment

  return (
    <>
      <PageHeader title={`Pedido #${o.number}`} lead={`${formatDate(o.created_at)} · ${o.channel === "mercadopago" ? "Mercado Pago" : "Web"}`} back={{ href: "/admin/pedidos", label: "Pedidos" }} actions={<OrderStatusSelect id={o.id} status={o.status} large />} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px] [&>*]:min-w-0">
        <div className="space-y-6">
          <Card title="Productos">
            <ul className="divide-y divide-zinc-100">
              {items.map((i) => (
                <li key={i.id} className="flex items-start justify-between gap-3 py-3 first:pt-0">
                  <div className="min-w-0">
                    <p className="font-medium">{i.name}</p>
                    <p className="text-sm text-zinc-500">{i.quantity} × {formatPrice(Number(i.unit_price))}{i.sku && ` · ${i.sku}`}</p>
                  </div>
                  <span className="shrink-0 font-semibold tabular-nums">{formatPrice(Number(i.total))}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1.5 border-t border-zinc-100 pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-zinc-500">Subtotal</dt><dd className="tabular-nums">{formatPrice(Number(o.subtotal))}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-zinc-500">{o.shipping.label}</dt><dd className="tabular-nums">{shippingText(Number(o.shipping_cost), o.shipping.id, formatPrice)}</dd></div>
              <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{formatPrice(Number(o.total))}</dd></div>
            </dl>
          </Card>
          {o.notes && (
            <Card title="Nota del comprador">
              <p className="whitespace-pre-line text-sm">{o.notes}</p>
            </Card>
          )}
          <Card title="Notas internas" description="Solo las ve tu equipo.">
            <OrderNotes id={o.id} initial={pay.staffNotes ?? ""} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Cliente">
            <p className="font-semibold">{c.name}</p>
            {c.dni && <p className="text-sm text-zinc-500">DNI/CUIT {c.dni}</p>}
            <ul className="mt-3 space-y-2 text-sm">
              <li><a href={`mailto:${c.email}`} className="flex items-center gap-2 break-all hover:underline"><Mail className="h-4 w-4 shrink-0 text-zinc-400" /> {c.email}</a></li>
              <li><a href={`tel:${c.phone}`} className="flex items-center gap-2 hover:underline"><Phone className="h-4 w-4 shrink-0 text-zinc-400" /> {c.phone}</a></li>
              {address && <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" /> {address}</li>}
            </ul>
            {wa.length >= 8 && (
              <a href={`https://wa.me/${wa.startsWith("54") ? wa : `54${wa.replace(/^0/, "")}`}?text=${encodeURIComponent(`Hola ${c.name.split(" ")[0]}, te escribimos de ${store.name} por tu pedido #${o.number}.`)}`} target="_blank" rel="noopener" className="mt-4 flex h-10 items-center justify-center rounded-lg bg-[#0e7a3e] text-sm font-semibold text-white">
                Escribir por WhatsApp
              </a>
            )}
          </Card>
          <Card title="Pago">
            {pay.provider === "mercadopago" ? (
              <div className="space-y-2 text-sm">
                <Badge tone={pay.status === "approved" ? "green" : pay.status === "rejected" ? "red" : "amber"}>{paymentStatusLabel[pay.status] ?? pay.status}</Badge>
                {pay.paymentId && <p className="text-zinc-600">Operación Mercado Pago <b className="font-mono">{pay.paymentId}</b></p>}
                {pay.method && <p className="text-zinc-600">Medio: {pay.method}{pay.installments && pay.installments > 1 ? ` · ${pay.installments} cuotas` : ""}</p>}
                {pay.approvedAt && <p className="text-zinc-600">Acreditado: {formatDate(pay.approvedAt)}</p>}
                {pay.note && <p className="font-medium text-amber-700">⚠️ {pay.note}. Revisalo en Mercado Pago antes de despachar.</p>}
                {pay.status === "pending" && !pay.paymentId && <p className="text-zinc-500">El comprador todavía no terminó el pago.</p>}
              </div>
            ) : (
              <p className="text-sm text-zinc-600">Sin pago online: coordinalo con el cliente y marcá el pedido como <b>Pagado</b> cuando lo cobres.</p>
            )}
          </Card>
          {store.checkout.manageStock && (
            <p className="text-xs text-zinc-500">{o.stock_applied ? "El stock de este pedido ya se descontó." : "El stock se descuenta al confirmar, pagar o despachar el pedido."}</p>
          )}
        </div>
      </div>
    </>
  )
}
