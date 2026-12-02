import Link from "next/link"
import { notFound } from "next/navigation"
import { CheckCircle2, Clock, CreditCard, XCircle } from "lucide-react"
import { storeFromParams } from "@/lib/page"
import { getOrderByToken, getOrderItems, syncMpPayment } from "@/lib/orders"
import { orderStatusLabel, paymentStatusLabel, shippingText } from "@/lib/checkout"
import { formatDate, formatPrice } from "@/lib/utils"
import { ButtonLink, WhatsappButton } from "@/components/store/ui"

export const dynamic = "force-dynamic"
export const metadata = { title: "Tu pedido", robots: { index: false, follow: false } }

type Props = { params: Promise<{ host: string; token: string }>; searchParams: Promise<{ payment_id?: string; collection_id?: string; status?: string }> }

/** Página privada del pedido (link con token). Al volver de Mercado Pago verifica el pago. */
export default async function OrderPage({ params, searchParams }: Props) {
  const store = await storeFromParams(params)
  const { token } = await params
  let order = await getOrderByToken(store.id, token)
  if (!order) notFound()
  const sp = await searchParams
  const paymentId = sp.payment_id ?? sp.collection_id
  if (order.payment.provider === "mercadopago" && paymentId && /^\d+$/.test(paymentId) && order.status === "pending" && store.mpReady) {
    order = (await syncMpPayment(store, paymentId)) ?? order
    // El link de Mercado Pago trae el id del pago de otro pedido: volvemos a leer el propio.
    if (order.public_token !== token) order = (await getOrderByToken(store.id, token))!
  }
  const items = await getOrderItems(order.id)
  const mp = order.payment.provider === "mercadopago"
  const pay = order.payment.status
  const paid = order.status === "paid" || pay === "approved"
  const failed = mp && (pay === "rejected" || pay === "cancelled") && order.status === "pending"
  const waiting = mp && !paid && !failed && order.status === "pending"

  const head = paid
    ? { icon: CheckCircle2, tone: "text-ok", title: "¡Pago aprobado!", text: "Ya estamos preparando tu pedido. Te mandamos el detalle por email." }
    : failed
      ? { icon: XCircle, tone: "text-danger", title: "El pago no se completó", text: "No se cobró nada. Podés intentarlo de nuevo con otro medio de pago." }
      : waiting
        ? { icon: Clock, tone: "text-signal-strong", title: pay === "in_process" || pay === "pending" && order.payment.paymentId ? "Tu pago está en revisión" : "Falta completar el pago", text: order.payment.paymentId ? "Mercado Pago está procesando el pago. Te avisamos por email apenas se acredite." : "Tu pedido está reservado. Completá el pago para confirmarlo." }
        : order.status === "cancelled"
          ? { icon: XCircle, tone: "text-danger", title: "Pedido cancelado", text: "Si tenés dudas, escribinos." }
          : { icon: CheckCircle2, tone: "text-ok", title: "¡Recibimos tu pedido!", text: store.checkout.instructions }

  const Icon = head.icon
  const address = [order.shipping.street, order.shipping.city, order.shipping.province, order.shipping.postalCode].filter(Boolean).join(", ")

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-6 md:py-16">
      <div className="rounded-brand bg-surface p-6 ring-1 ring-line md:p-10">
        <Icon className={`h-12 w-12 ${head.tone}`} aria-hidden="true" />
        <p className="mt-5 text-sm font-medium text-muted">Pedido #{order.number} · {formatDate(order.created_at)}</p>
        <h1 className="mt-1 font-display text-4xl font-bold md:text-5xl">{head.title}</h1>
        {head.text && <p className="mt-3 text-lg text-muted">{head.text}</p>}

        {(waiting || failed) && order.payment.url && !order.payment.paymentId && (
          <a href={order.payment.url} className="mt-6 inline-flex h-12 items-center gap-2 rounded-brand bg-signal px-6 text-sm font-semibold text-signal-ink">
            <CreditCard className="h-5 w-5" aria-hidden="true" /> Pagar con Mercado Pago
          </a>
        )}
        {failed && order.payment.url && order.payment.paymentId && (
          <a href={order.payment.url} className="mt-6 inline-flex h-12 items-center gap-2 rounded-brand bg-signal px-6 text-sm font-semibold text-signal-ink">
            <CreditCard className="h-5 w-5" aria-hidden="true" /> Reintentar el pago
          </a>
        )}

        <dl className="mt-8 grid gap-4 border-t border-line pt-6 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted">Estado</dt>
            <dd className="mt-0.5 font-semibold">{orderStatusLabel[order.status]}</dd>
          </div>
          <div>
            <dt className="text-muted">Pago</dt>
            <dd className="mt-0.5 font-semibold">{mp ? paymentStatusLabel[pay] ?? pay : order.status === "paid" ? "Pagado" : "A coordinar con la tienda"}</dd>
          </div>
          <div>
            <dt className="text-muted">Entrega</dt>
            <dd className="mt-0.5 font-semibold">{order.shipping.label}</dd>
            {address && <dd className="text-muted">{address}</dd>}
          </div>
        </dl>

        <ul className="mt-6 divide-y divide-line border-t border-line">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3 py-3 text-sm">
              <span>{i.quantity} × {i.name}</span>
              <span className="shrink-0 font-semibold tabular-nums">{formatPrice(Number(i.total))}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatPrice(Number(order.subtotal))}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Entrega</dt><dd className="tabular-nums">{shippingText(Number(order.shipping_cost), order.shipping.id, formatPrice)}</dd></div>
          <div className="flex items-baseline justify-between pt-1"><dt className="font-semibold">Total</dt><dd className="font-display text-2xl font-bold tabular-nums">{formatPrice(Number(order.total))}</dd></div>
        </dl>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {store.contact.whatsapp && <WhatsappButton text={`Hola, consulto por mi pedido #${order.number}.`} className="sm:flex-1">Consultar por WhatsApp</WhatsappButton>}
          <ButtonLink href="/productos" variant="ghost" className="sm:flex-1">Seguir comprando</ButtonLink>
        </div>
        <p className="mt-6 text-xs text-muted">Guardá este link para ver el estado de tu pedido{store.modules.accounts ? <>, o encontralo en <Link href="/cuenta" className="underline">Mi cuenta</Link> si compraste con tu sesión iniciada</> : null}.</p>
      </div>
    </div>
  )
}
