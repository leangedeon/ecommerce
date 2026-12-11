import { planAllowsSales, plans, publicPlans, selfServePlans, type Plan } from "@/lib/plans"

/**
 * Qué incluye cada plan, en lenguaje de venta. Sale de los módulos y las reglas
 * de diseño de lib/plans.ts: si cambia un plan, cambia la landing.
 */
export type FeatureRow = { label: string; value: (p: Plan) => boolean | string }

/** Formas de vender, de la más simple a la más completa. Cada plan incluye la suya y las anteriores. */
const salesSteps = [
  { mode: "catalog", label: "Consultas por WhatsApp" },
  { mode: "cart", label: "Pedidos con carrito" },
  { mode: "mercadopago", label: "Cobro con Mercado Pago" },
] as const

export const salesFeatures = (p: Plan) => salesSteps.map((s) => ({ label: s.label, included: planAllowsSales(p.id, s.mode) }))

export const featureRows: { group: string; rows: FeatureRow[] }[] = [
  {
    group: "Tu tienda",
    rows: [
      { label: "Productos", value: (p) => p.limits.products.replace(/^Hasta /, "").replace("Productos ilimitados", "Ilimitados") },
      { label: "Usuarios del panel", value: (p) => p.limits.admins.replace(/ usuarios? administrador(es)?/, "").replace("Usuarios administradores ilimitados", "Ilimitados") },
      { label: "Dirección propia o tu dominio", value: () => true },
      { label: "Panel para cargar desde el celular", value: () => true },
    ],
  },
  {
    group: "Ventas",
    rows: [
      ...salesSteps.map((s) => ({ label: s.label, value: (p: Plan) => planAllowsSales(p.id, s.mode) })),
      { label: "Comisión por ventas", value: () => "0%" },
      { label: "Stock, envíos y envío gratis", value: (p) => p.sales !== "catalog" },
      { label: "Cuentas de clientes", value: (p) => p.modules.accounts },
      { label: "Favoritos", value: (p) => p.modules.favorites },
      { label: "Buscador instantáneo", value: (p) => p.modules.search },
      { label: "Comparador de productos", value: (p) => p.modules.compare },
      { label: "Simulador de cuotas", value: (p) => p.modules.finance },
      { label: "Notificaciones push", value: (p) => p.push },
      { label: "Reporte diario de ventas por email", value: (p) => p.reports },
    ],
  },
  {
    group: "Google y contenido",
    rows: [
      { label: "SEO automático y Google Shopping", value: () => true },
      { label: "Marcas con página propia", value: (p) => p.modules.brands },
      { label: "Guías y blog", value: (p) => p.modules.guides },
    ],
  },
  {
    group: "Diseño",
    rows: [
      { label: "Tu logo y color de marca", value: () => true },
      { label: "Paleta de colores completa", value: (p) => p.design.palette === "full" },
      { label: "Tipografía de marca", value: (p) => p.design.fonts },
      { label: "Portada con foto", value: (p) => p.design.heroImage },
      { label: "Secciones de portada a elección", value: (p) => p.design.sections === null },
      { label: "Efectos visuales premium", value: (p) => p.design.effects },
    ],
  },
]

/** Lo más importante de cada plan, para la tarjeta de precio. */
export function highlights(p: Plan): string[] {
  const base = [p.limits.products, p.limits.admins, "SEO automático y Google Shopping"]
  if (p.id === "esencial") return [...base, "Tu logo y tu color de marca", "Cuentas de clientes"]
  if (p.id === "profesional") return [...base, "Paleta y tipografía de tu marca", "Portada con foto", "Buscador, marcas y blog", "Clientes y favoritos"]
  if (p.id === "enterprise") return [...base, "Todo lo del Premium", "Notificaciones push", "Reporte diario por email", "Precio según tu volumen"]
  return [...base, "Diseño completo con efectos", "Comparador y simulador de cuotas", "Notificaciones push", "Reporte diario de ventas por email", "Todo lo del Profesional"]
}

export const formatArs = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n)
/** Precio para mostrar: los planes sin precio fijo dicen "A consultar". */
export const priceLabel = (p: Plan) => (p.price === null ? "A consultar" : formatArs(p.price))
export const featuredPlan = "premium"
export { plans, publicPlans, selfServePlans }
