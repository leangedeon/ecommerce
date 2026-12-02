// Carga a REYMA como primera tienda, con el contenido del prototipo (../reyma/content).
// Uso: npm run seed:reyma [-- --reset]   (--reset borra el catálogo de la tienda antes)
import { createClient } from "@supabase/supabase-js"
import { readFileSync, readdirSync } from "node:fs"
import { join, resolve } from "node:path"

const SRC = resolve(process.env.REYMA_CONTENT ?? "../reyma/content")
const reset = process.argv.includes("--reset")
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })

const read = (p) => JSON.parse(readFileSync(join(SRC, p), "utf8"))
const dir = (d) => readdirSync(join(SRC, d)).filter((f) => f.endsWith(".json")).map((f) => ({ slug: f.replace(/\.json$/, ""), ...read(join(d, f)) }))
const must = ({ data, error }) => {
  if (error) throw new Error(error.message)
  return data
}

const e = read("empresa.json")
const realSocial = (u) => (u && new URL(u).pathname.length > 1 ? u : "")

const store = {
  slug: "reyma",
  name: e.name,
  legal_name: e.legalName,
  custom_domain: null,
  status: "active",
  sales_mode: "catalog",
  modules: { search: true, compare: true, finance: true, guides: true, faq: true, brands: true, accounts: true, favorites: true, whatsappWidget: true, consentBanner: true },
  branding: {
    colors: { primary: "#f5b400", dark: "#0d0e10", paper: "#f6f5f1", surface: "#ffffff", text: "#15171a" },
    font: "barlow",
    radius: "sm",
    uppercaseHeadings: true,
    placeholder: "poster",
  },
  contact: {
    whatsapp: e.whatsappNumber,
    whatsappDisplay: e.whatsappDisplay,
    whatsappGreeting: "¡Hola! 👋 ¿En qué te podemos ayudar? Elegí un área y te derivamos con un especialista.",
    whatsappAreas: [
      { id: "maquinas", label: "Máquinas nuevas y usadas", hint: "Cotización, disponibilidad, financiación" },
      { id: "motores", label: "Motores diésel", hint: "Motores completos y repotenciación" },
      { id: "repuestos", label: "Repuestos", hint: "Por código, modelo de motor o máquina" },
      { id: "servicio", label: "Servicio técnico", hint: "Turnos, diagnóstico, mantenimiento" },
    ],
    phone: e.phoneHref.replace("tel:", ""),
    phoneDisplay: e.phoneDisplay,
    email: e.email,
    street: e.street,
    city: e.city,
    region: "Ciudad Autónoma de Buenos Aires",
    postalCode: "C1280AEI",
    country: "AR",
    mapsQuery: e.mapsQuery,
    lat: e.lat,
    lng: e.lng,
    hours: e.hours,
    cuit: e.cuit,
    afipDataFiscalUrl: e.afipDataFiscalUrl,
    social: {
      instagram: realSocial(e.instagram),
      facebook: realSocial(e.facebook),
      youtube: realSocial(e.youtube),
      linkedin: realSocial(e.linkedin),
      mercadolibre: realSocial(e.mercadolibre),
    },
  },
  seo: {
    title: `${e.name} · Maquinaria vial, motores diésel y repuestos en Argentina`,
    titleTemplate: "%s | {name}",
    description: e.description,
    keywords: ["maquinaria vial", "cargadoras frontales", "motoniveladoras", "motores diésel", "repuestos maquinaria vial", "XCMG Argentina", "servicio técnico maquinaria"],
    businessType: "LocalBusiness",
    priceRange: "$$$",
    knowsAbout: ["Maquinaria vial", "Cargadoras frontales", "Motoniveladoras", "Motores diésel", "Repuestos para maquinaria vial", "Servicio técnico de maquinaria pesada"],
  },
  content: {
    topbar: ["Envíos a todo el país", e.hours],
    hero: {
      eyebrow: "Maquinaria vial · Motores · Repuestos",
      title: "Máquinas que",
      highlight: "no paran.",
      lead: "Equipos nuevos y usados, motores diésel y repuestos originales con stock real, servicio técnico propio y entrega en todo el país.",
      chips: ["Cargadoras", "Motoniveladoras", "Motores Weichai", "Eléctricas"],
      imageUrl: "",
      productSlug: "xcmg-lw300kn",
    },
    stats: [
      { value: "+150", label: "equipos y motores en catálogo" },
      { value: "+5.000", label: "repuestos en stock" },
      { value: "24", label: "provincias con entregas" },
      { value: "48 h", label: "despacho de repuestos" },
    ],
    pillarsTitle: "Comprás una máquina. Te llevás un equipo.",
    pillars: [
      { icon: "PackageCheck", title: "Stock real, entrega inmediata", text: "Disponibilidad visible online. Lo que ves, está en nuestro depósito." },
      { icon: "Wrench", title: "Servicio técnico propio", text: "Técnicos capacitados en fábrica, taller propio y asistencia en obra." },
      { icon: "Truck", title: "Envíos a todo el país", text: "Logística propia y con transportes asociados a las 24 provincias." },
      { icon: "Landmark", title: "Financiación a medida", text: "Planes en USD y pesos, leasing y líneas bancarias para PyMEs." },
    ],
    featuredTitle: "Entrega inmediata",
    featuredLead: "Equipos en stock, listos para trabajar.",
    about: {
      title: "Máquinas que no paran",
      body: "Stock real, repuestos en 48 h y un servicio técnico que entiende que una máquina parada es plata perdida.\n\nVendemos máquinas viales nuevas, cargadoras eléctricas, motores diésel completos y repuestos originales desde nuestra sede en Barracas, con taller propio y entregas en todo el país.",
      imageUrl: "",
    },
    cta: { title: "¿Listo para cotizar?", text: "Hablá con un asesor y recibí tu cotización hoy.", button: "Hablar con un asesor" },
    homeSections: ["categories", "featured", "pillars", "brands", "byCategory", "finance", "guides", "faq", "cta"],
    finance: { annualRate: 12, terms: [12, 24, 36, 48], downPayment: 30, note: "Simulación en USD de referencia, sujeta a aprobación crediticia." },
    defaultCurrency: "USD",
    priceNote: "+ IVA",
    quoteLabel: "Cotizar",
    catalogLabel: "Productos",
    footerText: e.description,
    shipsNationwide: true,
  },
  mail: { fromName: e.name },
  plan: "",
}

// ---- Tienda
let { data: existing } = await sb.from("ecommerce_stores").select("id").eq("slug", store.slug).maybeSingle()
const storeId = existing
  ? (must(await sb.from("ecommerce_stores").update(store).eq("id", existing.id).select("id").single())).id
  : (must(await sb.from("ecommerce_stores").insert(store).select("id").single())).id
console.log(`Tienda ${store.name}: ${storeId}`)

if (reset) {
  for (const t of ["products", "categories", "brands", "faqs", "posts"]) must(await sb.from(`ecommerce_${t}`).delete().eq("store_id", storeId).select("id"))
  console.log("Catálogo anterior borrado")
}

const upsert = async (table, rows) => (rows.length ? must(await sb.from(table).upsert(rows, { onConflict: "store_id,slug" }).select("id, slug")) : [])

// ---- Categorías (las de Reyma + Repuestos, que en el prototipo era una sección aparte)
const cats = dir("categorias")
const catRows = await upsert(
  "ecommerce_categories",
  [
    ...cats.map((c) => ({
      store_id: storeId, slug: c.slug, name: c.name, short_name: c.short ?? "", description: c.description ?? "", intro: c.intro ?? "",
      seo_title: c.seoTitle ?? "", seo_description: c.seoDescription ?? "", faqs: c.faqs ?? [], sort_order: c.order ?? 0,
    })),
    {
      store_id: storeId, slug: "repuestos", name: "Repuestos", short_name: "Repuestos",
      description: "Repuestos originales y alternativos para motores y máquinas, por código de parte.",
      intro: "Buscá por código de parte, modelo de motor o de máquina. Stock real y despacho en 48 h a todo el país.",
      seo_title: "Repuestos para maquinaria vial y motores diésel", seo_description: "Repuestos originales para motores Cummins, Weichai, Yuchai y máquinas XCMG. Buscá por código, consultá stock y recibí en 48 h.",
      faqs: [], sort_order: 50,
    },
  ],
)
const catBySlug = Object.fromEntries(catRows.map((c) => [c.slug, c.id]))
const catByLegacyId = Object.fromEntries(cats.map((c) => [c.id, catBySlug[c.slug]]))

// ---- Marcas
const brands = dir("marcas")
const brandRows = await upsert(
  "ecommerce_brands",
  brands.map((b) => ({ store_id: storeId, slug: b.slug, name: b.name, description: b.description ?? "", sort_order: b.order ?? 0 })),
)
const brandBySlug = Object.fromEntries(brandRows.map((b) => [b.slug, b.id]))

// ---- Productos
const badges = ["Entrega inmediata", "Nuevo", "Más vendido", "Eléctrico", "Certificado"]
const products = dir("productos").map((p) => ({
  store_id: storeId,
  slug: p.slug,
  name: p.name,
  model: p.model ?? "",
  sku: p.model ?? "",
  product_type: p.type ?? "",
  summary: p.summary ?? "",
  description: "",
  specs: p.specs ?? [],
  highlights: p.highlights ?? [],
  applications: p.applications ?? [],
  images: p.images ?? [],
  videos: p.videos ?? [],
  badge: badges.includes(p.badge) ? p.badge : "",
  price: p.priceFromUSD ?? null,
  currency: "USD",
  price_note: "+ IVA",
  show_price: true,
  stock_status: p.availability ?? "in_stock",
  condition: p.category === "usados" ? "used" : "new",
  featured: p.badge === "Entrega inmediata" || p.badge === "Más vendido",
  category_id: catByLegacyId[p.category] ?? null,
  brand_id: brandBySlug[p.brand] ?? null,
  sort_order: p.order ?? 0,
}))

const stockMap = { "En stock": "in_stock", "Últimas unidades": "in_stock", "A pedido · 7 días": "backorder" }
const parts = dir("repuestos").map((r) => ({
  store_id: storeId,
  slug: r.slug,
  name: `${r.name} ${r.code}`,
  model: r.code,
  sku: r.code,
  product_type: `Repuesto · ${r.group}`,
  summary: r.description || `${r.name} código ${r.code}${r.original ? ", original" : ""}. Consultá stock y precio.`,
  description: "",
  specs: [
    { label: "Código", value: r.code },
    ...(r.altCodes?.length ? [{ label: "Códigos alternativos", value: r.altCodes.join(", ") }] : []),
    { label: "Grupo", value: r.group },
    { label: "Tipo", value: r.original ? "Original" : "Alternativo" },
  ],
  highlights: [r.stock],
  applications: (r.fits ?? []).map((f) => f.replace(/-/g, " ").toUpperCase()),
  images: [],
  videos: [],
  badge: "",
  show_price: true,
  condition: "new",
  featured: false,
  price: r.priceUSD ?? null,
  currency: "USD",
  price_note: "+ IVA",
  stock_status: stockMap[r.stock] ?? "in_stock",
  category_id: catBySlug["repuestos"],
  brand_id: brandBySlug[r.brand] ?? null,
  sort_order: 100,
}))
const productRows = await upsert("ecommerce_products", [...products, ...parts])
console.log(`${catRows.length} categorías · ${brandRows.length} marcas · ${productRows.length} productos`)

// ---- Preguntas frecuentes (se reemplazan)
const faqGroups = read("preguntas.json").groups ?? []
must(await sb.from("ecommerce_faqs").delete().eq("store_id", storeId).select("id"))
const faqs = faqGroups.flatMap((g, gi) => g.items.map((f, i) => ({ store_id: storeId, question: f.q, answer: f.a, topic: g.group, sort_order: gi * 100 + i })))
if (faqs.length) must(await sb.from("ecommerce_faqs").insert(faqs).select("id"))

// ---- Guías: los bloques de Keystatic pasan a markdown simple
const toMarkdown = (blocks = []) =>
  blocks
    .map(({ discriminant: t, value: v }) => {
      if (t === "p") return v
      if (t === "h2") return `## ${typeof v === "string" ? v : v.text}`
      if (t === "h3") return `### ${v}`
      if (t === "ul") return v.map((i) => `- ${i}`).join("\n")
      if (t === "ol") return v.map((i, n) => `${n + 1}. ${i}`).join("\n")
      if (t === "callout") return `> **${v.title}** ${v.text}`
      if (t === "table") {
        const head = v.head.split("|").map((s) => s.trim())
        return [`Tabla: ${v.caption}`, `| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...v.rows.map((r) => `| ${r.split("|").map((s) => s.trim()).join(" | ")} |`)].join("\n")
      }
      return ""
    })
    .filter(Boolean)
    .join("\n\n")

const guides = dir("guias").map((g) => ({
  store_id: storeId,
  slug: g.slug,
  title: g.title,
  kind: g.kind ?? "Guía",
  excerpt: g.description ?? "",
  answer: g.answer ?? "",
  body: toMarkdown(g.blocks),
  product_slugs: g.products ?? [],
  faqs: g.faqs ?? [],
  seo_title: g.short ?? "",
  seo_description: g.description ?? "",
  published: true,
  published_at: g.published ?? new Date().toISOString(),
  updated_at: g.updated ?? new Date().toISOString(),
}))
await upsert("ecommerce_posts", guides)
console.log(`${faqs.length} preguntas · ${guides.length} guías`)
console.log("Listo. Abrí http://reyma.localhost:3000")
