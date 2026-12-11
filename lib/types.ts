/**
 * Tipos compartidos. Sin dependencias de servidor: los pueden importar los
 * componentes de cliente.
 */

export type SalesMode = "catalog" | "cart" | "mercadopago"
export type StoreStatus = "draft" | "active" | "suspended"
/** Cobro del plan. "exempt": tienda manejada a mano, sin cobro automático. */
export type BillingStatus = "exempt" | "pending" | "active" | "past_due" | "cancelled"

/** Suscripción de Mercado Pago de la tienda (columna billing). */
export type BillingInfo = {
  preapprovalId?: string
  status?: string
  /** Suscripción nueva (cambio de plan o reactivación) que todavía no se autorizó. */
  pendingPreapprovalId?: string
  pendingPlan?: string
  lastSyncAt?: string
  lastChargeAt?: string
  failedNotifiedAt?: string
  /** Último estado de bloqueo aplicado (para invalidar la caché al cambiar). */
  blocked?: boolean
  history?: { at: string; event: string; detail?: string }[]
}

/** Módulos que el superadmin prende o apaga por tienda. */
export type StoreModules = {
  search: boolean
  compare: boolean
  finance: boolean
  guides: boolean
  faq: boolean
  brands: boolean
  accounts: boolean
  favorites: boolean
  whatsappWidget: boolean
  consentBanner: boolean
}

export type HeroStyle = "simple" | "split" | "full"

export type FontChoice = "barlow" | "oswald" | "montserrat" | "poppins" | "playfair" | "inter" | "system"

export type Branding = {
  logoUrl: string
  /** Variante del logo para fondos oscuros (header/footer). Si falta se usa logoUrl. */
  logoDarkUrl: string
  logoWidth: number
  logoHeight: number
  faviconUrl: string
  colors: {
    /** Color de marca: botones, acentos (el amarillo de Reyma). */
    primary: string
    /** Fondo oscuro de header, hero y footer (el negro de Reyma). */
    dark: string
    /** Fondo general de la página. */
    paper: string
    /** Tarjetas y superficies. */
    surface: string
    /** Texto principal. */
    text: string
  }
  font: FontChoice
  radius: "none" | "sm" | "md" | "lg"
  uppercaseHeadings: boolean
  /** Cómo se ven los productos sin foto. */
  placeholder: "poster" | "soft"
  /** Portada: simple (texto centrado), split (texto + foto), full (foto de fondo a todo el ancho). */
  heroStyle: HeroStyle
}

export type WhatsappArea = { id: string; label: string; hint: string }
export type Social = Partial<Record<"instagram" | "facebook" | "youtube" | "linkedin" | "tiktok" | "x" | "mercadolibre", string>>

export type Contact = {
  whatsapp: string // solo dígitos con código de país: 5491112345678
  whatsappDisplay: string
  whatsappGreeting: string
  whatsappAreas: WhatsappArea[]
  phone: string // +541112345678
  phoneDisplay: string
  email: string
  street: string
  city: string
  region: string
  postalCode: string
  country: string
  mapsQuery: string
  mapsUrl: string
  lat: number | null
  lng: number | null
  hours: string
  cuit: string
  afipDataFiscalUrl: string
  social: Social
}

export type Seo = {
  title: string
  titleTemplate: string
  description: string
  keywords: string[]
  ogImageUrl: string
  locale: string
  /** Tipo schema.org del negocio: Store, LocalBusiness, AutoPartsStore, ClothingStore… */
  businessType: string
  priceRange: string
  knowsAbout: string[]
  googleVerification: string
  bingVerification: string
  gaId: string
  gtmId: string
  metaPixelId: string
  googleAdsId: string
  noindex: boolean
}

export type Stat = { value: string; label: string }
export type Pillar = { icon: string; title: string; text: string }

export type HomeSectionId = "categories" | "featured" | "pillars" | "brands" | "byCategory" | "finance" | "guides" | "faq" | "about" | "cta"

export type Content = {
  topbar: string[]
  hero: {
    eyebrow: string
    title: string
    highlight: string
    lead: string
    chips: string[]
    imageUrl: string
    productSlug: string
  }
  stats: Stat[]
  pillars: Pillar[]
  pillarsTitle: string
  featuredTitle: string
  featuredLead: string
  about: { title: string; body: string; imageUrl: string }
  cta: { title: string; text: string; button: string }
  homeSections: HomeSectionId[]
  finance: { annualRate: number; terms: number[]; downPayment: number; note: string }
  defaultCurrency: "ARS" | "USD"
  priceNote: string
  quoteLabel: string
  footerText: string
  catalogLabel: string
  shipsNationwide: boolean
}

export type ShippingOption = {
  id: string
  label: string
  description: string
  price: number
  /** Pide dirección completa al comprador (envío a domicilio). */
  needsAddress: boolean
}

/** Venta online: lo configura cada tienda desde su panel (Cobros y envíos). */
export type CheckoutSettings = {
  /** "options": el comprador elige entre las opciones cargadas. "coordinate": el envío se arregla después. */
  shippingMode: "options" | "coordinate"
  shippingOptions: ShippingOption[]
  /** Envío gratis desde este subtotal (pesos). null = nunca. */
  freeShippingFrom: number | null
  /** Productos en USD: "convert" se venden en pesos con la cotización; "consult" quedan para consultar. */
  usdPolicy: "convert" | "consult"
  usdRate: number | null
  /** Controla cantidades: no deja comprar más de lo que hay y descuenta al confirmar o cobrar. */
  manageStock: boolean
  /** Texto que ve el comprador al terminar el pedido (cómo sigue, formas de pago…). */
  instructions: string
}

export type PaymentSettings = {
  mpAccessTokenEnc: string
  mpPublicKey: string
  mpWebhookSecretEnc: string
  /** Cuenta verificada al guardar (para mostrarla en el panel). */
  mpAccount: { id: number; nickname: string; email: string; test: boolean } | null
  mpUpdatedAt: string
}

export type MailSettings = {
  gmailUser: string
  /** Cifrada con ENCRYPTION_KEY. Nunca sale del servidor. */
  gmailAppPasswordEnc: string
  fromName: string
  notifyTo: string
}

/** Reporte diario por email (Premium y Enterprise). */
export type ReportSettings = { daily: boolean; recipients: string; lastSentDay?: string }

export type PushSettings = { appId: string; apiKeyEnc: string }

export type StoreRow = {
  id: string
  slug: string
  name: string
  legal_name: string
  custom_domain: string | null
  status: StoreStatus
  sales_mode: SalesMode
  modules: Partial<StoreModules>
  checkout?: Partial<CheckoutSettings>
  /** Credenciales de cobro cifradas. Nunca salen del servidor. */
  payments?: Partial<PaymentSettings>
  branding: Partial<Branding>
  contact: Partial<Contact>
  seo: Partial<Seo>
  content: Partial<Content>
  mail: Partial<MailSettings>
  /** App de OneSignal de la tienda. La API key va cifrada y nunca sale del servidor. */
  push?: Partial<PushSettings>
  /** Reporte diario por email. Sale con la cuenta de Gmail de la tienda. */
  reports?: Partial<ReportSettings>
  plan: string
  notes: string
  billing_status?: BillingStatus
  paid_until?: string | null
  owner_user_id?: string | null
  billing?: BillingInfo
  created_at: string
  updated_at: string
}

/** Tienda con todos los valores por defecto aplicados. Lo que viaja al cliente. */
export type Store = {
  id: string
  slug: string
  name: string
  legalName: string
  customDomain: string | null
  /** URL canónica (https://dominio o subdominio). */
  url: string
  status: StoreStatus
  /** Plan impago (alta autogestionada): el sitio y el panel no se muestran. */
  billingBlocked: boolean
  /** Alta autogestionada: el dueño configura la marca y paga el plan solo. */
  selfService: boolean
  salesMode: SalesMode
  plan: string
  /** Efectos visuales del plan (grilla, brillo, franjas). */
  effects: boolean
  /** Tamaño del mapa con la dirección, según el plan. */
  mapSize: "compact" | "wide"
  checkout: CheckoutSettings
  /** Mercado Pago conectado (hay access token cargado). */
  mpReady: boolean
  /** Notificaciones push: el plan las incluye y la tienda tiene una app de OneSignal. */
  push: boolean
  /** App ID de OneSignal de la tienda (público: lo usa el navegador para suscribirse). */
  pushAppId: string
  modules: StoreModules
  branding: Branding
  contact: Contact
  seo: Seo
  content: Content
}

export type Faq = { q: string; a: string }
export type Spec = { label: string; value: string }
export type ProductImage = { src: string; alt: string; width?: number; height?: number }
export type ProductVideo = { youtubeId: string; title: string; uploadDate: string; duration?: string }
export type StockStatus = "in_stock" | "out_of_stock" | "preorder" | "backorder"

export type Category = {
  id: string
  parentId: string | null
  slug: string
  name: string
  shortName: string
  description: string
  intro: string
  imageUrl: string
  seoTitle: string
  seoDescription: string
  faqs: Faq[]
  sortOrder: number
  active: boolean
}

export type Brand = { id: string; slug: string; name: string; description: string; logoUrl: string; sortOrder: number }

export type Product = {
  id: string
  slug: string
  name: string
  model: string
  sku: string
  productType: string
  summary: string
  description: string
  specs: Spec[]
  highlights: string[]
  applications: string[]
  images: ProductImage[]
  videos: ProductVideo[]
  badge: string
  price: number | null
  compareAtPrice: number | null
  currency: "ARS" | "USD"
  priceNote: string
  showPrice: boolean
  stockStatus: StockStatus
  stockQty: number | null
  condition: "new" | "used" | "refurbished"
  featured: boolean
  active: boolean
  seoTitle: string
  seoDescription: string
  sortOrder: number
  categoryId: string | null
  brandId: string | null
  category: Pick<Category, "id" | "slug" | "name"> | null
  brand: Pick<Brand, "id" | "slug" | "name"> | null
  updatedAt: string
}

export type Post = {
  id: string
  slug: string
  title: string
  kind: string
  excerpt: string
  answer: string
  body: string
  coverUrl: string
  productSlugs: string[]
  faqs: Faq[]
  seoTitle: string
  seoDescription: string
  published: boolean
  publishedAt: string
  updatedAt: string
}

export type FaqItem = { id: string; question: string; answer: string; topic: string; sortOrder: number }

export type UserRole = "superadmin" | "store_admin" | "customer"

export type OrderStatus = "pending" | "confirmed" | "paid" | "shipped" | "delivered" | "cancelled"
