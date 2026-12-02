import type { CheckoutSettings, Product, SalesMode, ShippingOption } from "@/lib/types"

/**
 * Reglas de compra compartidas entre el sitio (carrito) y el servidor (que
 * siempre recalcula con los datos de la base). El carrito se cobra en pesos:
 * los productos en USD se convierten con la cotización de la tienda o quedan
 * para consultar, según lo que elija la tienda.
 */

type Buyable = Pick<Product, "price" | "showPrice" | "currency" | "stockStatus" | "stockQty" | "active">

export const sellsOnline = (mode: SalesMode) => mode === "cart" || mode === "mercadopago"

/** Precio unitario en pesos, o null si el producto no se puede comprar online. */
export function unitPriceArs(p: Buyable, c: CheckoutSettings): number | null {
  if (!p.showPrice || p.price === null || !(p.price > 0)) return null
  if (p.currency === "ARS") return p.price
  if (c.usdPolicy === "convert" && c.usdRate && c.usdRate > 0) return Math.round(p.price * c.usdRate)
  return null
}

/** Máximo que se puede pedir de un producto (con stock controlado, lo que hay). */
export function maxQty(p: Buyable, c: CheckoutSettings) {
  if (c.manageStock && p.stockQty !== null && p.stockQty !== undefined) return Math.max(0, Math.min(p.stockQty, 999))
  return 999
}

export type BuyCheck = { ok: true; price: number } | { ok: false; reason: string }

export function canBuy(p: Buyable, c: CheckoutSettings, mode: SalesMode): BuyCheck {
  if (!sellsOnline(mode)) return { ok: false, reason: "La tienda no vende online." }
  if (!p.active) return { ok: false, reason: "Ya no está publicado." }
  if (p.stockStatus === "out_of_stock") return { ok: false, reason: "Sin stock." }
  if (maxQty(p, c) < 1) return { ok: false, reason: "Sin stock." }
  const price = unitPriceArs(p, c)
  if (price === null) return { ok: false, reason: "Precio a consultar." }
  return { ok: true, price }
}

export const coordinateOption: ShippingOption = {
  id: "coordinar",
  label: "Envío o retiro a coordinar",
  description: "Te contactamos para acordar la entrega y su costo.",
  price: 0,
  needsAddress: false,
}

/** Opciones de entrega que ve el comprador. */
export function shippingOptions(c: CheckoutSettings): ShippingOption[] {
  if (c.shippingMode === "coordinate" || !c.shippingOptions.length) return [coordinateOption]
  return c.shippingOptions
}

export function shippingCost(option: ShippingOption, subtotal: number, c: CheckoutSettings) {
  if (c.freeShippingFrom && subtotal >= c.freeShippingFrom && option.needsAddress) return 0
  return Math.max(0, option.price || 0)
}

export const orderStatusLabel: Record<string, string> = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  paid: "Pagado",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
}

export const paymentStatusLabel: Record<string, string> = {
  none: "A coordinar",
  pending: "Pago pendiente",
  in_process: "Pago en revisión",
  approved: "Pago aprobado",
  rejected: "Pago rechazado",
  cancelled: "Pago cancelado",
  refunded: "Devuelto",
  charged_back: "Contracargo",
}

/** Texto del costo de entrega en un pedido ya hecho. */
export const shippingText = (cost: number, optionId: string, fmt: (n: number) => string) => (cost > 0 ? fmt(cost) : optionId === "coordinar" ? "A coordinar" : "Sin cargo")
