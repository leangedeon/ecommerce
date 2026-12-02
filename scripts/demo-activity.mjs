// Actividad de ejemplo para los paneles de las tiendas demo: consultas, clientes y favoritos.
// Personas y mensajes inventados. Las cuentas no tienen clave usable (no se puede iniciar sesión con ellas).
// Uso: node --env-file=.env.local scripts/demo-activity.mjs
import { createClient } from "@supabase/supabase-js"
import { randomBytes } from "node:crypto"

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const must = ({ data, error }) => {
  if (error) throw new Error(error.message)
  return data
}

// Generador con semilla: cada corrida produce los mismos datos.
let seed = 42
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const pick = (a) => a[Math.floor(rnd() * a.length)]
const ago = (maxDays) => new Date(Date.now() - rnd() * maxDays * 86400_000).toISOString()

const first = ["Martina", "Sofía", "Valentina", "Camila", "Lucía", "Julieta", "Agustina", "Florencia", "Carolina", "Paula", "Mariana", "Natalia", "Juan", "Santiago", "Matías", "Nicolás", "Tomás", "Federico", "Lucas", "Martín", "Diego", "Gonzalo", "Pablo", "Ezequiel", "Facundo", "Ignacio", "Rodrigo", "Sebastián"]
const last = ["González", "Rodríguez", "Gómez", "Fernández", "López", "Díaz", "Martínez", "Pérez", "García", "Sánchez", "Romero", "Sosa", "Álvarez", "Torres", "Ruiz", "Ramírez", "Flores", "Acosta", "Benítez", "Medina", "Herrera", "Aguirre", "Pereyra", "Gutiérrez", "Molina", "Castro"]
const strip = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
const person = (areaCodes) => {
  const f = pick(first)
  const l = pick(last)
  return {
    name: `${f} ${l}`,
    email: `${strip(f)}.${strip(l)}${Math.floor(rnd() * 90 + 10)}@${pick(["gmail.com", "gmail.com", "gmail.com", "hotmail.com", "yahoo.com.ar", "outlook.com"])}`,
    phone: `${pick(areaCodes)} ${Math.floor(rnd() * 9000 + 1000)}-${Math.floor(rnd() * 9000 + 1000)}`,
  }
}

const sources = [
  {},
  {},
  { utm_source: "google", utm_medium: "cpc", utm_campaign: "busqueda-marca" },
  { utm_source: "google", utm_medium: "cpc", utm_campaign: "pmax-catalogo" },
  { utm_source: "instagram", utm_medium: "social", utm_campaign: "reels" },
  { referrer: "https://www.google.com/" },
]
const statuses = ["new", "new", "new", "in_progress", "in_progress", "answered", "answered", "answered", "answered", "closed"]

const stores = {
  lumbre: {
    areas: ["11", "11", "11", "221", "351"],
    provinces: ["CABA", "CABA", "Buenos Aires", "Buenos Aires", "Córdoba", "Santa Fe", "Mendoza"],
    reasons: ["Asesoramiento y ventas", "Proyectos a medida", "Envíos y entregas"],
    company: ["", "", "", "Estudio Nómade Arquitectura", "Hotel Casa Palermo", ""],
    messages: [
      (p) => `Hola! Me interesa el ${p}. ¿Se puede hacer en 200 cm de largo y en pana verde?`,
      (p) => `Quería saber el tiempo de entrega del ${p} para zona norte.`,
      (p) => `¿El ${p} lo tienen para ver en el showroom? Paso el sábado.`,
      (p) => `Buenas, ¿qué telas tienen disponibles para el ${p}? Tengo un gato, busco algo resistente.`,
      () => "Somos un estudio de arquitectura y estamos amoblando un departamento de 3 ambientes. ¿Hacen precio por proyecto completo?",
      (p) => `¿Hacen envíos a Córdoba? Me interesa el ${p}.`,
      () => "Hola, ¿tienen lista de precios para mesas de comedor de 6 personas en roble?",
    ],
  },
  andes: {
    areas: ["294", "294", "11", "11", "2944", "261"],
    provinces: ["Río Negro", "Río Negro", "Neuquén", "CABA", "Buenos Aires", "Mendoza", "Chubut"],
    reasons: ["Asesoramiento de equipo", "Alquiler", "Garantías y cambios"],
    company: ["", "", "", "", "Patagonia Expediciones", ""],
    messages: [
      (p) => `Hola! Voy a hacer la travesía Frey–Jakob en enero. ¿Me sirve la ${p} o necesito algo más abrigado?`,
      (p) => `¿Qué talle me recomiendan de la ${p}? Mido 1,78 y uso L normalmente.`,
      () => "Quiero alquilar 2 carpas y 2 bolsas de dormir para el finde largo. ¿Tienen disponibilidad?",
      (p) => `¿La ${p} tiene stock en 42? Necesito que llegue a Buenos Aires antes del 20.`,
      () => "Somos una agencia de trekking y buscamos precio por cantidad para 10 mochilas.",
      (p) => `Compré la ${p} el mes pasado y se rompió el cierre. ¿Cómo hago para la garantía?`,
      () => "¿Hacen asesoramiento para armar el equipo para el Lanín? Es mi primera montaña.",
    ],
  },
  patitas: {
    areas: ["351", "351", "351", "3543", "3525"],
    provinces: ["Córdoba", "Córdoba", "Córdoba", "Córdoba"],
    reasons: ["Hacer un pedido", "Suscripción mensual", "Consultas"],
    company: ["", "", "", "", "Veterinaria San Roque", ""],
    messages: [
      (p) => `Hola! Quiero pedir el ${p}, ¿llega hoy a barrio Jardín?`,
      (p) => `¿Tienen el ${p} en bolsa más chica? Somos nuevos con el cachorro.`,
      () => "Quiero sumarme a la suscripción mensual con dos bolsas de 15 kg. ¿Cómo funciona?",
      (p) => `¿El ${p} sirve para un gato de 12 años con problemas renales?`,
      () => "Tengo una veterinaria en Villa Allende. ¿Venden por mayor?",
      (p) => `Ayer pedí el ${p} y todavía no llegó. ¿Me pasan el estado del envío?`,
      () => "¿Qué alimento me recomiendan para un golden de 8 meses?",
    ],
  },
}

for (const [slug, cfg] of Object.entries(stores)) {
  const { data: store } = await sb.from("ecommerce_stores").select("id").eq("slug", slug).single()
  const products = must(await sb.from("ecommerce_products").select("id, name").eq("store_id", store.id))
  must(await sb.from("ecommerce_inquiries").delete().eq("store_id", store.id).select("id"))
  must(await sb.from("ecommerce_users").delete().eq("store_id", store.id).eq("role", "customer").select("id"))

  // Clientes registrados (sin clave usable).
  const customers = Array.from({ length: 38 + Math.floor(rnd() * 30) }, () => {
    const p = person(cfg.areas)
    const created = ago(150)
    return {
      store_id: store.id, role: "customer", email: p.email, name: p.name, phone: rnd() > 0.4 ? p.phone : "",
      password_hash: `!demo-${randomBytes(12).toString("hex")}`, active: true, created_at: created,
      last_login_at: rnd() > 0.3 ? new Date(Math.max(new Date(created).getTime(), Date.now() - rnd() * 20 * 86400_000)).toISOString() : null,
    }
  })
  const unique = [...new Map(customers.map((c) => [c.email, c])).values()]
  const users = must(await sb.from("ecommerce_users").insert(unique).select("id, name, email, phone"))

  // Favoritos.
  const favs = new Map()
  for (const u of users) for (let i = 0; i < Math.floor(rnd() * 4); i++) {
    const pid = pick(products).id
    favs.set(`${u.id}:${pid}`, { user_id: u.id, product_id: pid, created_at: ago(60) })
  }
  if (favs.size) must(await sb.from("ecommerce_favorites").insert([...favs.values()]).select("user_id"))

  // Consultas de los últimos 45 días (las más recientes, más probablemente "nuevas").
  const inquiries = Array.from({ length: 30 + Math.floor(rnd() * 15) }, () => {
    const registered = rnd() > 0.65 ? pick(users) : null
    const p = registered ?? person(cfg.areas)
    const product = rnd() > 0.25 ? pick(products) : null
    const created = ago(45)
    const ageDays = (Date.now() - new Date(created).getTime()) / 86400_000
    const status = ageDays < 3 ? pick(["new", "new", "in_progress"]) : pick(statuses.filter((s) => s !== "new"))
    const reason = pick(cfg.reasons)
    return {
      store_id: store.id, user_id: registered?.id ?? null, product_id: product?.id ?? null,
      name: p.name, email: p.email, phone: p.phone || person(cfg.areas).phone, company: pick(cfg.company),
      subject: [reason, product?.name].filter(Boolean).join(" · "),
      message: pick(cfg.messages)(product?.name ?? "producto"),
      source: product ? "product" : "form", status,
      notes: status === "answered" ? pick(["Se le pasó presupuesto por WhatsApp.", "Respondido por mail con opciones.", "Coordinamos visita al local.", ""]) : "",
      meta: { province: pick(cfg.provinces), page: product ? "/productos" : "/contacto", attribution: pick(sources) },
      created_at: created, updated_at: created,
    }
  })
  must(await sb.from("ecommerce_inquiries").insert(inquiries).select("id"))

  // Formularios enviados también cuentan como evento de contacto en el gráfico.
  must(await sb.from("ecommerce_events").insert(inquiries.map((q) => ({ store_id: store.id, type: "generate_lead", product_id: q.product_id, path: q.meta.page, created_at: q.created_at }))).select("id"))

  const nuevos = inquiries.filter((q) => q.status === "new").length
  console.log(`✓ ${slug}: ${users.length} clientes · ${favs.size} favoritos · ${inquiries.length} consultas (${nuevos} nuevas)`)
}
