import type { Branding, CheckoutSettings, Contact, Content, MailSettings, Seo, Store, StoreModules, StoreRow } from "@/lib/types"
import { storeUrl } from "@/lib/hosts"
import { applyPlanBranding, applyPlanContent, designFor, effectiveSales, fullDesign, planAllowsPush } from "@/lib/plans"
import { isBillingBlocked } from "@/lib/billing-rules"

/**
 * Valores por defecto de cada tienda. La base guarda solo lo que se configuró;
 * todo lo demás sale de acá. Agregar un campo nuevo = agregarlo acá y en types.
 */

export const defaultModules: StoreModules = {
  search: true,
  compare: false,
  finance: false,
  guides: false,
  faq: true,
  brands: true,
  accounts: true,
  favorites: true,
  whatsappWidget: true,
  consentBanner: true,
}

export const defaultBranding: Branding = {
  logoUrl: "",
  logoDarkUrl: "",
  logoWidth: 160,
  logoHeight: 40,
  faviconUrl: "",
  colors: { primary: "#2563eb", dark: "#0f172a", paper: "#f8fafc", surface: "#ffffff", text: "#0f172a" },
  font: "inter",
  radius: "md",
  uppercaseHeadings: false,
  placeholder: "soft",
  heroStyle: "split",
}

export const defaultContact: Contact = {
  whatsapp: "",
  whatsappDisplay: "",
  whatsappGreeting: "¡Hola! 👋 ¿En qué te podemos ayudar?",
  whatsappAreas: [
    { id: "ventas", label: "Ventas", hint: "Precios, stock y envíos" },
    { id: "postventa", label: "Postventa", hint: "Consultas sobre una compra" },
  ],
  phone: "",
  phoneDisplay: "",
  email: "",
  street: "",
  city: "",
  region: "",
  postalCode: "",
  country: "AR",
  mapsQuery: "",
  mapsUrl: "",
  lat: null,
  lng: null,
  hours: "",
  cuit: "",
  afipDataFiscalUrl: "",
  social: {},
}

export const defaultSeo: Seo = {
  title: "",
  titleTemplate: "%s | {name}",
  description: "",
  keywords: [],
  ogImageUrl: "",
  locale: "es_AR",
  businessType: "Store",
  priceRange: "$$",
  knowsAbout: [],
  googleVerification: "",
  bingVerification: "",
  gaId: "",
  gtmId: "",
  metaPixelId: "",
  googleAdsId: "",
  noindex: false,
}

export const defaultContent: Content = {
  topbar: ["Envíos a todo el país"],
  hero: {
    eyebrow: "",
    title: "Bienvenidos",
    highlight: "",
    lead: "",
    chips: [],
    imageUrl: "",
    productSlug: "",
  },
  stats: [],
  pillars: [
    { icon: "PackageCheck", title: "Stock real", text: "Lo que ves publicado está disponible." },
    { icon: "Truck", title: "Envíos a todo el país", text: "Despachamos a las 24 provincias." },
    { icon: "MessageCircle", title: "Atención personalizada", text: "Te asesoramos por WhatsApp antes y después de comprar." },
    { icon: "ShieldCheck", title: "Compra segura", text: "Garantía y factura en todas las operaciones." },
  ],
  pillarsTitle: "Por qué elegirnos",
  featuredTitle: "Destacados",
  featuredLead: "",
  about: { title: "Quiénes somos", body: "", imageUrl: "" },
  cta: { title: "¿Tenés dudas?", text: "Escribinos y te respondemos en minutos.", button: "Hablar con un asesor" },
  homeSections: ["categories", "featured", "pillars", "brands", "byCategory", "guides", "faq", "cta"],
  finance: { annualRate: 45, terms: [6, 12, 18, 24], downPayment: 30, note: "Simulación de referencia sujeta a aprobación." },
  defaultCurrency: "ARS",
  priceNote: "",
  quoteLabel: "Consultar",
  footerText: "",
  catalogLabel: "Productos",
  shipsNationwide: true,
}

export const defaultCheckout: CheckoutSettings = {
  shippingMode: "options",
  shippingOptions: [
    { id: "retiro", label: "Retiro en el local", description: "Te avisamos cuando esté listo.", price: 0, needsAddress: false },
    { id: "envio", label: "Envío a domicilio", description: "Te confirmamos el costo según la zona.", price: 0, needsAddress: true },
  ],
  freeShippingFrom: null,
  usdPolicy: "consult",
  usdRate: null,
  manageStock: false,
  instructions: "Te contactamos a la brevedad para coordinar el pago y la entrega.",
}

export const defaultMail: MailSettings = { gmailUser: "", gmailAppPasswordEnc: "", fromName: "", notifyTo: "" }

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)

/** Mezcla profunda: los objetos se combinan, los arrays y valores se reemplazan. Ignora null/undefined. */
export function merge<T>(base: T, over: unknown): T {
  if (!isObj(over) || !isObj(base)) return base
  const out: Record<string, unknown> = { ...base }
  for (const [k, v] of Object.entries(over)) {
    if (v === undefined || v === null) continue
    out[k] = isObj(v) && isObj(out[k]) ? merge(out[k], v) : v
  }
  return out as T
}

/**
 * Con `asSaved` devuelve lo guardado tal cual (para el editor del superadmin);
 * si no, aplica las reglas de diseño y de venta del plan (lo que ve el sitio).
 */
/**
 * App de OneSignal de la tienda: la propia (una por dominio) o, si no tiene,
 * la de NEXT_PUBLIC_ONESIGNAL_APP_ID como respaldo.
 */
const pushAppId = (row: StoreRow) => row.push?.appId || process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID || ""

export function normalizeStore(row: StoreRow, { asSaved = false } = {}): Store {
  const seo = merge(defaultSeo, row.seo)
  const design = asSaved ? fullDesign : designFor(row.plan)
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    legalName: row.legal_name || row.name,
    customDomain: row.custom_domain,
    url: storeUrl(row),
    status: row.status,
    billingBlocked: isBillingBlocked(row),
    selfService: (row.billing_status ?? "exempt") !== "exempt",
    salesMode: asSaved ? row.sales_mode : effectiveSales(row.plan, row.sales_mode),
    plan: row.plan ?? "",
    effects: design.effects,
    mapSize: design.map,
    checkout: merge(defaultCheckout, row.checkout ?? {}),
    mpReady: !!row.payments?.mpAccessTokenEnc,
    push: planAllowsPush(row.plan) && !!pushAppId(row),
    pushAppId: planAllowsPush(row.plan) ? pushAppId(row) : "",
    modules: merge(defaultModules, row.modules),
    branding: applyPlanBranding(merge(defaultBranding, row.branding), design),
    contact: merge(defaultContact, row.contact),
    seo: { ...seo, titleTemplate: (seo.titleTemplate || "%s | {name}").replace("{name}", row.name) },
    content: applyPlanContent(merge(defaultContent, row.content), design),
  }
}
