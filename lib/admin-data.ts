import "server-only"
import { db, T } from "@/lib/db"
import { mapBrand, mapCategory, mapPost, mapProduct } from "@/lib/catalog"

/** Lecturas del panel: sin caché y con lo inactivo/no publicado incluido. */

async function rows<R>(p: PromiseLike<{ data: R[] | null; error: unknown }>) {
  const { data, error } = await p
  if (error) throw error
  return data ?? []
}

export async function adminCategories(storeId: string) {
  return (await rows(db().from(T.categories).select("*").eq("store_id", storeId).order("sort_order").order("name"))).map(mapCategory)
}

export async function adminBrands(storeId: string) {
  return (await rows(db().from(T.brands).select("*").eq("store_id", storeId).order("sort_order").order("name"))).map(mapBrand)
}

export async function adminProducts(storeId: string) {
  const [list, cats, brands] = await Promise.all([
    rows(db().from(T.products).select("*").eq("store_id", storeId).order("sort_order").order("name")),
    adminCategories(storeId),
    adminBrands(storeId),
  ])
  const c = new Map(cats.map((x) => [x.id, x]))
  const b = new Map(brands.map((x) => [x.id, x]))
  return list.map((r) => mapProduct(r, c, b))
}

export async function adminProduct(storeId: string, id: string) {
  const { data } = await db().from(T.products).select("*").eq("store_id", storeId).eq("id", id).maybeSingle()
  return data ? mapProduct(data) : null
}

export async function adminFaqs(storeId: string) {
  return rows(db().from(T.faqs).select("*").eq("store_id", storeId).order("sort_order"))
}

export async function adminPosts(storeId: string) {
  return (await rows(db().from(T.posts).select("*").eq("store_id", storeId).order("published_at", { ascending: false }))).map(mapPost)
}

export async function adminPost(storeId: string, id: string) {
  const { data } = await db().from(T.posts).select("*").eq("store_id", storeId).eq("id", id).maybeSingle()
  return data ? mapPost(data) : null
}

export type InquiryRow = {
  id: string
  name: string
  email: string
  phone: string
  company: string
  subject: string
  message: string
  source: string
  status: "new" | "in_progress" | "answered" | "closed" | "spam"
  notes: string
  meta: Record<string, unknown>
  product_id: string | null
  created_at: string
}

export async function adminInquiries(storeId: string, status?: string) {
  let q = db().from(T.inquiries).select("*").eq("store_id", storeId).order("created_at", { ascending: false }).limit(300)
  if (status && status !== "all") q = q.eq("status", status)
  return (await rows(q)) as InquiryRow[]
}

export async function adminInquiry(storeId: string, id: string) {
  const { data } = await db().from(T.inquiries).select("*").eq("store_id", storeId).eq("id", id).maybeSingle()
  return data as InquiryRow | null
}

export async function adminOrders(storeId: string) {
  return rows(db().from(T.orders).select("*").eq("store_id", storeId).order("created_at", { ascending: false }).limit(300))
}

export async function adminCustomers(storeId: string) {
  return rows(db().from(T.users).select("id, email, name, phone, active, last_login_at, created_at").eq("store_id", storeId).eq("role", "customer").order("created_at", { ascending: false }).limit(500))
}

export async function adminStaff(storeId: string) {
  return rows(db().from(T.users).select("id, email, name, active, last_login_at, created_at").eq("store_id", storeId).eq("role", "store_admin").order("created_at"))
}

const count = async (p: PromiseLike<{ count: number | null }>) => (await p).count ?? 0

/** Números del tablero (últimos 30 días). */
export async function dashboardStats(storeId: string) {
  const since = new Date(Date.now() - 30 * 86400_000).toISOString()
  const head = { count: "exact" as const, head: true }
  const [inquiries30, newInquiries, products, customers, whatsapp30, phone30, events] = await Promise.all([
    count(db().from(T.inquiries).select("*", head).eq("store_id", storeId).gte("created_at", since)),
    count(db().from(T.inquiries).select("*", head).eq("store_id", storeId).eq("status", "new")),
    count(db().from(T.products).select("*", head).eq("store_id", storeId).eq("active", true)),
    count(db().from(T.users).select("*", head).eq("store_id", storeId).eq("role", "customer")),
    count(db().from(T.events).select("*", head).eq("store_id", storeId).eq("type", "whatsapp_click").gte("created_at", since)),
    count(db().from(T.events).select("*", head).eq("store_id", storeId).eq("type", "phone_click").gte("created_at", since)),
    rows(db().from(T.events).select("type, product_id, created_at").eq("store_id", storeId).gte("created_at", since).limit(5000)),
  ])
  // Contactos por día (WhatsApp + llamadas + formularios) para el gráfico.
  const days = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 86400_000).toISOString().slice(0, 10))
  const perDay = Object.fromEntries(days.map((d) => [d, 0]))
  const perProduct = new Map<string, number>()
  for (const e of events as { type: string; product_id: string | null; created_at: string }[]) {
    const d = e.created_at.slice(0, 10)
    if (d in perDay) perDay[d]++
    if (e.product_id) perProduct.set(e.product_id, (perProduct.get(e.product_id) ?? 0) + 1)
  }
  const topProducts = [...perProduct.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  return { inquiries30, newInquiries, products, customers, whatsapp30, phone30, perDay: days.map((d) => ({ day: d, value: perDay[d] })), topProducts }
}
