import type { Branding, Content, HeroStyle, HomeSectionId, SalesMode, StoreModules } from "@/lib/types"

/**
 * Planes comerciales. Es la misma fuente para el superadmin (botón "Aplicar
 * plan") y para la propuesta comercial. Los precios son mensuales, en pesos.
 * Los límites (productos, usuarios) hoy son informativos: no se bloquean.
 */
export type PlanId = "esencial" | "profesional" | "premium" | "enterprise"

export type Plan = {
  id: PlanId
  name: string
  /** Precio mensual en pesos. null = a consultar: no se contrata online, se acuerda por WhatsApp. */
  price: number | null
  /** Si se ofrece en la web, el registro y el cambio de plan. Un plan oculto sigue vigente para las tiendas que ya lo tienen. */
  public: boolean
  tagline: string
  look: string
  /** Modo de venta más completo del plan. Cada uno incluye a los anteriores: catalog < cart < mercadopago. */
  sales: SalesMode
  limits: { products: string; admins: string }
  modules: StoreModules
  design: PlanDesign
  /** Notificaciones push (OneSignal) a los visitantes que se suscriben desde la home. */
  push: boolean
  /** Reporte diario de ventas y visitas por email, con la cuenta de Gmail de la tienda. */
  reports: boolean
}

/**
 * Qué se puede personalizar del diseño en cada plan. El sitio aplica estas
 * reglas al mostrarse (ver applyPlanDesign): lo guardado no se pierde, así que
 * si la tienda sube de plan recupera lo que tenía configurado.
 */
export type PlanDesign = {
  /** "primary": solo el color de marca sobre una plantilla clara fija. "full": los 5 colores. */
  palette: "primary" | "full"
  fonts: boolean
  /** Esquinas y títulos en mayúsculas. */
  shape: boolean
  heroStyles: HeroStyle[]
  heroImage: boolean
  stats: boolean
  /** Secciones fijas de la home (null = el cliente elige y ordena). */
  sections: HomeSectionId[] | null
  /** Grilla técnica, brillo de color y franjas de marca. */
  effects: boolean
  poster: boolean
  /** Mapa con la dirección de la tienda: "compact" dentro del contenido, "wide" a todo el ancho. */
  map: "compact" | "wide"
}

export const fullDesign: PlanDesign = {
  palette: "full", fonts: true, shape: true, heroStyles: ["split", "full", "simple"], heroImage: true, stats: true, sections: null, effects: true, poster: true, map: "wide",
}

const base: StoreModules = {
  search: false, compare: false, finance: false, guides: false, faq: true, brands: false,
  accounts: false, favorites: false, whatsappWidget: true, consentBanner: true,
}

export const plans: Plan[] = [
  {
    id: "esencial",
    name: "Esencial",
    price: 89_900,
    // Fuera de la oferta por ahora: lo conservan las tiendas que ya lo tienen.
    public: false,
    tagline: "Tu catálogo online con WhatsApp y pedidos, listo hoy mismo.",
    look: "Plantilla clara y prolija: tu logo y un color de marca, tipografía del sistema.",
    sales: "cart",
    limits: { products: "Hasta 100 productos", admins: "1 usuario administrador" },
    modules: { ...base, accounts: true },
    design: {
      palette: "primary", fonts: false, shape: false, heroStyles: ["simple"], heroImage: false, stats: false,
      sections: ["categories", "featured", "pillars", "faq", "cta"], effects: false, poster: false, map: "compact",
    },
    push: false,
    reports: false,
  },
  {
    id: "profesional",
    name: "Profesional",
    price: 179_000,
    public: true,
    tagline: "Una tienda con tu identidad, que cobra online.",
    look: "Tu paleta completa, tipografía de marca, portada con foto y secciones a elección.",
    sales: "mercadopago",
    limits: { products: "Hasta 1.000 productos", admins: "1 usuario administrador" },
    modules: { ...base, search: true, brands: true, guides: true, accounts: true, favorites: true },
    design: { palette: "full", fonts: true, shape: true, heroStyles: ["split"], heroImage: true, stats: false, sections: null, effects: false, poster: false, map: "compact" },
    push: false,
    reports: false,
  },
  {
    id: "premium",
    name: "Premium",
    price: 275_000,
    public: true,
    tagline: "El diseño más completo y herramientas para vender más, con notificaciones push.",
    look: "Identidad visual a medida, pensada para tu rubro (como la versión actual de Reyma).",
    sales: "mercadopago",
    limits: { products: "Hasta 5.000 productos", admins: "1 usuario administrador" },
    modules: { ...base, search: true, brands: true, guides: true, accounts: true, favorites: true, compare: true, finance: true },
    design: fullDesign,
    push: true,
    reports: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: null,
    public: true,
    tagline: "Para catálogos grandes y equipos: la tienda Premium, sin límites de capacidad.",
    look: "Identidad visual a medida, pensada para tu rubro.",
    sales: "mercadopago",
    limits: { products: "Productos ilimitados", admins: "Usuarios administradores ilimitados" },
    modules: { ...base, search: true, brands: true, guides: true, accounts: true, favorites: true, compare: true, finance: true },
    design: fullDesign,
    push: true,
    reports: true,
  },
]

/** Planes que se ofrecen, en el orden en que se muestran. */
export const publicPlans = plans.filter((p) => p.public)

/** Planes que se contratan online con débito automático. */
export const selfServePlans = publicPlans.filter((p) => p.price !== null)

/** Si un plan se puede pagar online. Un plan oculto se puede seguir pagando si es el que ya tiene la tienda. */
export const canPayOnline = (plan: Plan, currentPlan?: string | null) => plan.price !== null && (plan.public || plan.id === currentPlan)

export const planById = (id: string) => plans.find((p) => p.id === id)

const salesOrder: SalesMode[] = ["catalog", "cart", "mercadopago"]

/** Si el plan incluye ese modo de venta. Sin plan asignado no hay restricciones. */
export function planAllowsSales(planId: string | null | undefined, mode: SalesMode) {
  const plan = planById(planId ?? "")
  return !plan || salesOrder.indexOf(mode) <= salesOrder.indexOf(plan.sales)
}

/** Modo de venta que se aplica: el guardado o, si el plan no lo incluye, el más completo del plan. */
export const effectiveSales = (planId: string | null | undefined, saved: SalesMode): SalesMode =>
  planAllowsSales(planId, saved) ? saved : planById(planId ?? "")!.sales

/** Plan más barato que incluye un modo de venta: para los carteles "Desde el plan…". */
export const planForSales = (mode: SalesMode) => publicPlans.find((p) => planAllowsSales(p.id, mode))?.name ?? "Premium"

/** Si el plan incluye notificaciones push. Sin plan asignado no hay restricciones. */
export const planAllowsPush = (planId: string | null | undefined) => planById(planId ?? "")?.push ?? true

/** Plan más barato con notificaciones push: para el cartel "Disponible en…" del panel. */
export const planForPush = () => publicPlans.find((p) => p.push)?.name ?? "Premium"

/** Si el plan incluye el reporte diario por email. Sin plan asignado no hay restricciones. */
export const planAllowsReports = (planId: string | null | undefined) => planById(planId ?? "")?.reports ?? true

/** Plan más barato con reporte diario: para el cartel "Disponible en…". */
export const planForReports = () => publicPlans.find((p) => p.reports)?.name ?? "Premium"

/** Reglas de diseño del plan. Sin plan asignado no hay restricciones. */
export const designFor = (planId: string | null | undefined): PlanDesign => planById(planId ?? "")?.design ?? fullDesign

/** Plan más barato que habilita algo: para los carteles "Disponible en…" del panel. */
export const planThatUnlocks = (test: (d: PlanDesign) => boolean) => publicPlans.find((p) => test(p.design))?.name ?? "Premium"

/** Plantilla clara fija del plan Esencial: solo cambia el color de marca. */
const basicColors = { dark: "#ffffff", paper: "#f6f6f7", surface: "#ffffff", text: "#18181b" }

export function applyPlanBranding(b: Branding, d: PlanDesign): Branding {
  return {
    ...b,
    colors: d.palette === "full" ? b.colors : { ...basicColors, primary: b.colors.primary },
    // En la plantilla clara el header es blanco: el logo para fondo oscuro no aplica.
    logoDarkUrl: d.palette === "full" ? b.logoDarkUrl : "",
    font: d.fonts ? b.font : "system",
    radius: d.shape ? b.radius : "md",
    uppercaseHeadings: d.shape ? b.uppercaseHeadings : false,
    placeholder: d.poster ? b.placeholder : "soft",
    heroStyle: d.heroStyles.includes(b.heroStyle) ? b.heroStyle : d.heroStyles[0],
  }
}

export function applyPlanContent(c: Content, d: PlanDesign): Content {
  return {
    ...c,
    stats: d.stats ? c.stats : [],
    hero: d.heroImage ? c.hero : { ...c.hero, imageUrl: "" },
    homeSections: d.sections ?? c.homeSections,
  }
}
