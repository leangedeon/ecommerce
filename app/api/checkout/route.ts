import { after } from "next/server"
import { currentStore, getCustomer } from "@/lib/auth"
import { fail, json, rateLimit, readJson, sameOrigin, str } from "@/lib/api"
import { sellsOnline } from "@/lib/checkout"
import { CheckoutError, createOrder, getOrderItems, mailBuyer, mailStore, quoteCart, type CartLine } from "@/lib/orders"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const cartFrom = (v: unknown): CartLine[] =>
  Array.isArray(v) ? v.slice(0, 100).map((l) => ({ productId: str(l?.productId, 40), qty: Number(l?.qty) || 1 })) : []

/**
 * Carrito y checkout.
 * - `{ quote: true, cart }` devuelve precios y disponibilidad actuales (sin crear nada).
 * - `{ cart, customer, shippingId, address, notes }` crea el pedido. Con
 *   Mercado Pago responde la URL de pago; si no, la página del pedido.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Origen no permitido", 403)
  const store = await currentStore()
  if (!store) return fail("Tienda no encontrada", 404)
  if (!sellsOnline(store.salesMode)) return fail("Esta tienda no vende online.", 400)
  const body = await readJson(req)
  if (!body) return fail("Datos inválidos")
  const cart = cartFrom(body.cart)

  if (body.quote === true) {
    if (!rateLimit(req, `quote:${store.id}`, 60, 60_000)) return fail("Demasiadas consultas.", 429)
    return json(await quoteCart(store, cart))
  }

  if (!rateLimit(req, `checkout:${store.id}`, 8, 10 * 60_000)) return fail("Demasiados intentos. Probá en unos minutos.", 429)
  const c = (body.customer ?? {}) as Record<string, unknown>
  const a = (body.address ?? {}) as Record<string, unknown>
  const customer = { name: str(c.name, 120), email: str(c.email, 160).toLowerCase(), phone: str(c.phone, 40), dni: str(c.dni, 20) }
  const address = { street: str(a.street, 160), city: str(a.city, 80), province: str(a.province, 60), postalCode: str(a.postalCode, 12) }
  const errors: Record<string, string> = {}
  if (customer.name.length < 2) errors.name = "Ingresá tu nombre."
  if (!EMAIL.test(customer.email)) errors.email = "Ingresá un email válido."
  if (customer.phone.replace(/\D/g, "").length < 8) errors.phone = "Ingresá un teléfono con código de área."
  if (body.needsAddress === true) {
    if (!address.street) errors.street = "Ingresá la dirección."
    if (!address.city) errors.city = "Ingresá la localidad."
    if (!address.province) errors.province = "Elegí la provincia."
  }
  if (Object.keys(errors).length) return json({ errors }, 422)

  const session = await getCustomer(store.id)
  try {
    const { order, payUrl } = await createOrder(store, {
      cart,
      customer,
      shippingId: str(body.shippingId, 40),
      address,
      notes: str(body.notes, 2000),
      userId: session?.userId ?? null,
      attribution: typeof body.attribution === "object" && body.attribution ? (body.attribution as Record<string, unknown>) : {},
    })
    if (!payUrl) {
      // Sin pago online: avisos por email apenas se crea el pedido.
      after(async () => {
        const items = await getOrderItems(order.id)
        await Promise.allSettled([mailBuyer(store, order, items, "created"), mailStore(store, order, items)])
      })
    }
    return json({ ok: true, number: order.number, total: Number(order.total), redirect: payUrl ?? `/pedido/${order.public_token}` })
  } catch (err) {
    if (err instanceof CheckoutError) return json({ error: err.message, problems: err.problems ?? [] }, 409)
    console.error("[checkout]", err)
    return fail("No pudimos registrar el pedido. Probá de nuevo.", 500)
  }
}
