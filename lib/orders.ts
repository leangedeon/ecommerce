import "server-only"
import { db, T } from "@/lib/db"
import { randomToken } from "@/lib/crypto"
import { canBuy, maxQty, shippingCost, shippingOptions, shippingText, orderStatusLabel, paymentStatusLabel } from "@/lib/checkout"
import { escapeHtml as e, mailLayout, notifyAddress, sendStoreMail } from "@/lib/mailer"
import { createPreference, getPayment, mpTokenFor, type MpPayment } from "@/lib/mercadopago"
import { formatPrice } from "@/lib/utils"
import { invalidateStore } from "@/lib/cache"
import type { OrderStatus, Store } from "@/lib/types"

/**
 * Pedidos: cotización (siempre con precios de la base, nunca los del
 * navegador), alta, cambios de estado con stock y avisos por email, y la
 * sincronización con los pagos de Mercado Pago.
 */

export type CartLine = { productId: string; qty: number }

export type QuoteLine = {
  productId: string
  slug: string
  name: string
  sku: string
  image: string
  unitPrice: number
  qty: number
  maxQty: number
  total: number
}

export type Quote = { lines: QuoteLine[]; problems: { productId: string; name: string; reason: string }[]; subtotal: number }

type ProductRow = {
  id: string; slug: string; name: string; sku: string; price: number | null; show_price: boolean; currency: "ARS" | "USD"
  stock_status: "in_stock" | "out_of_stock" | "preorder" | "backorder"; stock_qty: number | null; active: boolean; images: { src: string }[]
}

export async function quoteCart(store: Store, cart: CartLine[]): Promise<Quote> {
  const wanted = new Map<string, number>()
  for (const l of cart) {
    if (!/^[0-9a-f-]{36}$/.test(l.productId)) continue
    wanted.set(l.productId, Math.min(999, (wanted.get(l.productId) ?? 0) + Math.max(1, Math.floor(Number(l.qty) || 1))))
  }
  if (!wanted.size) return { lines: [], problems: [], subtotal: 0 }
  const { data, error } = await db()
    .from(T.products)
    .select("id, slug, name, sku, price, show_price, currency, stock_status, stock_qty, active, images")
    .eq("store_id", store.id)
    .in("id", [...wanted.keys()])
  if (error) throw error
  const rows = new Map((data as ProductRow[]).map((r) => [r.id, r]))
  const lines: QuoteLine[] = []
  const problems: Quote["problems"] = []
  for (const [id, qty] of wanted) {
    const r = rows.get(id)
    if (!r) {
      problems.push({ productId: id, name: "Producto", reason: "Ya no está publicado." })
      continue
    }
    const p = { price: r.price === null ? null : Number(r.price), showPrice: r.show_price, currency: r.currency, stockStatus: r.stock_status, stockQty: r.stock_qty, active: r.active }
    const check = canBuy(p, store.checkout, store.salesMode)
    if (!check.ok) {
      problems.push({ productId: id, name: r.name, reason: check.reason })
      continue
    }
    const max = maxQty(p, store.checkout)
    const q = Math.min(qty, max)
    if (q < qty) problems.push({ productId: id, name: r.name, reason: max === 1 ? "Solo queda 1 unidad." : `Solo quedan ${max} unidades.` })
    lines.push({ productId: id, slug: r.slug, name: r.name, sku: r.sku, image: r.images?.[0]?.src ?? "", unitPrice: check.price, qty: q, maxQty: max, total: check.price * q })
  }
  return { lines, problems, subtotal: lines.reduce((a, l) => a + l.total, 0) }
}

export type CheckoutInput = {
  cart: CartLine[]
  customer: { name: string; email: string; phone: string; dni: string }
  shippingId: string
  address: { street: string; city: string; province: string; postalCode: string }
  notes: string
  userId: string | null
  attribution: Record<string, unknown>
}

export type OrderRow = {
  id: string; store_id: string; user_id: string | null; number: number; status: OrderStatus; channel: string
  customer: { name: string; email: string; phone: string; dni?: string }
  shipping: { id: string; label: string; needsAddress: boolean; street?: string; city?: string; province?: string; postalCode?: string }
  currency: string; subtotal: number; shipping_cost: number; total: number
  payment: { provider: "none" | "mercadopago"; status: string; preferenceId?: string; url?: string; paymentId?: string; method?: string; installments?: number; approvedAt?: string }
  notes: string; public_token: string; stock_applied: boolean; created_at: string; updated_at: string
}

export type OrderItemRow = { id: string; order_id: string; product_id: string | null; name: string; sku: string; unit_price: number; quantity: number; total: number }

export class CheckoutError extends Error {
  constructor(message: string, public problems?: Quote["problems"]) {
    super(message)
  }
}

/** Crea el pedido. Con Mercado Pago devuelve además la URL de pago. */
export async function createOrder(store: Store, input: CheckoutInput): Promise<{ order: OrderRow; payUrl?: string }> {
  const quote = await quoteCart(store, input.cart)
  if (quote.problems.length) throw new CheckoutError("Algunos productos cambiaron. Revisá el carrito.", quote.problems)
  if (!quote.lines.length) throw new CheckoutError("El carrito está vacío.")

  const option = shippingOptions(store.checkout).find((o) => o.id === input.shippingId)
  if (!option) throw new CheckoutError("Elegí cómo recibir el pedido.")
  const shipping = shippingCost(option, quote.subtotal, store.checkout)
  const useMp = store.salesMode === "mercadopago" && store.mpReady
  const token = randomToken(18)

  const base = {
    store_id: store.id,
    user_id: input.userId,
    status: "pending" as const,
    channel: useMp ? "mercadopago" : "web",
    customer: input.customer,
    shipping: { id: option.id, label: option.label, needsAddress: option.needsAddress, ...input.address },
    currency: "ARS",
    subtotal: quote.subtotal,
    shipping_cost: shipping,
    total: quote.subtotal + shipping,
    payment: { provider: useMp ? "mercadopago" : "none", status: useMp ? "pending" : "none" },
    notes: input.notes,
    public_token: token,
  }

  // Número correlativo por tienda. Si dos pedidos chocan, el índice único lo
  // detecta y se reintenta con el siguiente.
  let order: OrderRow | null = null
  for (let attempt = 0; attempt < 6 && !order; attempt++) {
    const { data: last } = await db().from(T.orders).select("number").eq("store_id", store.id).order("number", { ascending: false }).limit(1).maybeSingle()
    const number = (last?.number ?? 1000) + 1
    const { data, error } = await db().from(T.orders).insert({ ...base, number }).select("*").single()
    if (error && error.code !== "23505") throw error
    order = (data as OrderRow) ?? null
  }
  if (!order) throw new CheckoutError("No pudimos registrar el pedido. Probá de nuevo.")

  const { error: itemsError } = await db()
    .from(T.orderItems)
    .insert(quote.lines.map((l) => ({ order_id: order!.id, product_id: l.productId, name: l.name, sku: l.sku, unit_price: l.unitPrice, quantity: l.qty, total: l.total })))
  if (itemsError) {
    await db().from(T.orders).delete().eq("id", order.id)
    throw itemsError
  }

  if (!useMp) return { order }

  try {
    const mpToken = await mpTokenFor(store.id)
    const items = quote.lines.map((l) => ({ id: l.sku || l.productId, title: l.name.slice(0, 250), quantity: l.qty, unit_price: l.unitPrice, ...(l.image ? { picture_url: l.image } : {}) }))
    if (shipping > 0) items.push({ id: "envio", title: `Envío: ${option.label}`, quantity: 1, unit_price: shipping })
    const pref = await createPreference(mpToken, {
      orderId: order.id,
      items,
      payer: { name: input.customer.name, email: input.customer.email },
      backUrl: `${store.url}/pedido/${token}`,
      notificationUrl: `${store.url}/api/payments/mercadopago/webhook`,
      statementDescriptor: store.name,
    })
    const payment = { ...order.payment, preferenceId: pref.id, url: pref.url }
    await db().from(T.orders).update({ payment }).eq("id", order.id)
    return { order: { ...order, payment }, payUrl: pref.url }
  } catch (err) {
    await db().from(T.orders).delete().eq("id", order.id)
    console.error("[mercadopago] preferencia", err)
    throw new CheckoutError("No pudimos iniciar el pago con Mercado Pago. Probá de nuevo en unos minutos.")
  }
}

export async function getOrderByToken(storeId: string, token: string) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null
  const { data } = await db().from(T.orders).select("*").eq("store_id", storeId).eq("public_token", token).maybeSingle()
  return (data as OrderRow) ?? null
}

export async function getOrderItems(orderId: string) {
  const { data } = await db().from(T.orderItems).select("*").eq("order_id", orderId)
  return (data ?? []) as OrderItemRow[]
}

const takesStock: OrderStatus[] = ["confirmed", "paid", "shipped", "delivered"]

/** Descuenta o devuelve stock según el estado (si la tienda controla stock). */
async function syncStock(store: Store, order: Pick<OrderRow, "id">, status: OrderStatus) {
  if (!store.checkout.manageStock) return
  const take = takesStock.includes(status) ? true : status === "cancelled" ? false : null
  if (take === null) return
  const { error } = await db().rpc("ecommerce_order_stock", { p_order: order.id, p_take: take })
  if (error) console.error("[stock]", error.message)
  // El stock cambió: el catálogo publicado se vuelve a generar.
  else invalidateStore(store.id)
}

/** Cambio de estado desde el panel o por un pago. Avisa al comprador por email. */
export async function changeOrderStatus(store: Store, orderId: string, status: OrderStatus, opts: { notify?: boolean; payment?: Partial<OrderRow["payment"]> } = {}) {
  const { data: prev } = await db().from(T.orders).select("*").eq("id", orderId).eq("store_id", store.id).single()
  if (!prev) throw new Error("Pedido no encontrado")
  const order = prev as OrderRow
  const patch: Record<string, unknown> = { status, updated_at: new Date().toISOString() }
  if (opts.payment) patch.payment = { ...order.payment, ...opts.payment }
  const { error } = await db().from(T.orders).update(patch).eq("id", orderId)
  if (error) throw error
  await syncStock(store, order, status)
  if (opts.notify !== false && status !== order.status) await mailStatus(store, { ...order, ...patch } as OrderRow).catch((err) => console.error("[mail] estado", err?.message))
  return { ...order, ...patch } as OrderRow
}

/** Trae el pago de Mercado Pago y actualiza el pedido. Idempotente. */
export async function syncMpPayment(store: Store, paymentId: string): Promise<OrderRow | null> {
  const token = await mpTokenFor(store.id)
  let payment: MpPayment
  try {
    payment = await getPayment(token, paymentId)
  } catch (err) {
    console.error("[mercadopago] pago", paymentId, (err as Error).message)
    return null
  }
  if (!payment.external_reference) return null
  const { data } = await db().from(T.orders).select("*").eq("id", payment.external_reference).eq("store_id", store.id).maybeSingle()
  if (!data) return null
  const order = data as OrderRow
  const paymentPatch = {
    status: payment.status,
    paymentId: String(payment.id),
    method: payment.payment_method_id,
    installments: payment.installments,
    approvedAt: payment.date_approved ?? undefined,
  }
  // Seguridad: el monto pagado tiene que cubrir el total del pedido.
  const amountOk = payment.currency_id === "ARS" && payment.transaction_amount + 0.5 >= Number(order.total)

  if (payment.status === "approved" && amountOk) {
    if (order.status === "pending" || order.status === "cancelled") {
      const updated = await changeOrderStatus(store, order.id, "paid", { notify: false, payment: paymentPatch })
      const items = await getOrderItems(order.id)
      await Promise.allSettled([mailBuyer(store, updated, items, "paid"), mailStore(store, updated, items)])
      return updated
    }
  } else if ((payment.status === "refunded" || payment.status === "charged_back") && order.status !== "cancelled") {
    return changeOrderStatus(store, order.id, "cancelled", { payment: paymentPatch })
  }
  // Pendiente, rechazado, etc.: solo se registra el estado del pago.
  if (order.payment.status !== payment.status || order.payment.paymentId !== String(payment.id)) {
    const merged = { ...order.payment, ...paymentPatch, ...(payment.status === "approved" && !amountOk ? { status: "in_process", note: "Monto distinto al del pedido" } : {}) }
    await db().from(T.orders).update({ payment: merged, updated_at: new Date().toISOString() }).eq("id", order.id)
    return { ...order, payment: merged }
  }
  return order
}

/* --------------------------------- Emails -------------------------------- */

function itemsTable(order: OrderRow, items: OrderItemRow[]) {
  const row = (a: string, b: string, bold = false) => `<tr><td style="padding:6px 0">${a}</td><td style="padding:6px 0;text-align:right;white-space:nowrap">${bold ? `<b>${b}</b>` : b}</td></tr>`
  return `<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-collapse:collapse">
    ${items.map((i) => row(`${i.quantity} × ${e(i.name)}`, formatPrice(Number(i.total)))).join("")}
    <tr><td colspan="2" style="border-top:1px solid #e4e4e7"></td></tr>
    ${row("Subtotal", formatPrice(Number(order.subtotal)))}
    ${row(`Entrega: ${e(order.shipping.label)}`, shippingText(Number(order.shipping_cost), order.shipping.id, formatPrice))}
    ${row("Total", formatPrice(Number(order.total)), true)}
  </table>`
}

function addressText(order: OrderRow) {
  const s = order.shipping
  return [s.street, s.city, s.province, s.postalCode].filter(Boolean).join(", ")
}

export async function mailBuyer(store: Store, order: OrderRow, items: OrderItemRow[], kind: "created" | "paid") {
  const link = `${store.url}/pedido/${order.public_token}`
  const title = kind === "paid" ? `¡Pago aprobado! Pedido #${order.number}` : `Recibimos tu pedido #${order.number}`
  const intro =
    kind === "paid"
      ? "Tu pago se acreditó. Ya estamos preparando tu pedido."
      : store.checkout.instructions || "Te contactamos a la brevedad para coordinar el pago y la entrega."
  await sendStoreMail(store.id, {
    to: order.customer.email,
    subject: `${title} · ${store.name}`,
    html: mailLayout({
      storeName: store.name,
      color: store.branding.colors.primary,
      title,
      body: `<p>Hola ${e(order.customer.name.split(" ")[0] ?? "")}, ${e(intro)}</p>${itemsTable(order, items)}<p style="margin-top:20px"><a href="${link}" style="color:${store.branding.colors.primary}">Ver el pedido</a></p>`,
      footer: "Si tenés alguna duda, respondé este email.",
    }),
  })
}

export async function mailStore(store: Store, order: OrderRow, items: OrderItemRow[]) {
  const to = await notifyAddress(store.id)
  if (!to) return
  const paid = order.status === "paid"
  const c = order.customer
  await sendStoreMail(store.id, {
    to,
    replyTo: c.email,
    subject: `${paid ? "Nuevo pedido pagado" : "Nuevo pedido"} #${order.number} · ${formatPrice(Number(order.total))}`,
    html: mailLayout({
      storeName: store.name,
      color: store.branding.colors.primary,
      title: `${paid ? "Pedido pagado con Mercado Pago" : "Nuevo pedido desde la web"} · #${order.number}`,
      body: `<p><b>${e(c.name)}</b> · ${e(c.email)} · ${e(c.phone)}${c.dni ? ` · DNI/CUIT ${e(c.dni)}` : ""}</p>${addressText(order) ? `<p>${e(addressText(order))}</p>` : ""}${order.notes ? `<p style="white-space:pre-line"><i>${e(order.notes)}</i></p>` : ""}${itemsTable(order, items)}`,
      footer: `Gestionalo desde el panel: ${store.url}/admin/pedidos/${order.id}`,
    }),
  })
}

async function mailStatus(store: Store, order: OrderRow) {
  const texts: Partial<Record<OrderStatus, string>> = {
    confirmed: "Confirmamos tu pedido y lo estamos preparando.",
    paid: "Registramos el pago de tu pedido.",
    shipped: "Tu pedido ya salió. Pronto lo vas a tener.",
    delivered: "Tu pedido figura como entregado. ¡Gracias por tu compra!",
    cancelled: "Tu pedido fue cancelado. Si no lo esperabas, respondé este email.",
  }
  const text = texts[order.status]
  if (!text) return
  await sendStoreMail(store.id, {
    to: order.customer.email,
    subject: `Pedido #${order.number}: ${orderStatusLabel[order.status].toLowerCase()} · ${store.name}`,
    html: mailLayout({
      storeName: store.name,
      color: store.branding.colors.primary,
      title: `Pedido #${order.number} · ${orderStatusLabel[order.status]}`,
      body: `<p>${e(text)}</p><p><a href="${store.url}/pedido/${order.public_token}" style="color:${store.branding.colors.primary}">Ver el pedido</a></p>`,
    }),
  })
}

export { orderStatusLabel, paymentStatusLabel }
