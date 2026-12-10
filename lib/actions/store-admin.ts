"use server"

import { currentStore, getSession } from "@/lib/auth"
import { db, T } from "@/lib/db"
import { invalidateStore } from "@/lib/cache"
import { slugify } from "@/lib/utils"
import { setPassword } from "@/lib/users"
import { passwordProblem } from "@/lib/password"
import type { CheckoutSettings, Faq, OrderStatus, ProductImage, ProductVideo, SalesMode, Spec } from "@/lib/types"
import { encrypt } from "@/lib/crypto"
import { mpAccount } from "@/lib/mercadopago"
import { changeOrderStatus } from "@/lib/orders"
import { planAllowsPush, planAllowsSales, planForPush, planForSales } from "@/lib/plans"
import { sendStorePush } from "@/lib/push"

/**
 * Acciones del panel de la tienda. Cada una valida que quien llama sea staff
 * de la tienda del dominio actual: el storeId nunca viene del cliente.
 */

export type ActionResult<T = unknown> = { ok: true; data?: T } | { ok: false; error: string }

async function guard() {
  const [store, s] = await Promise.all([currentStore(), getSession("staff")])
  if (!store || !s || s.storeId !== store.id || (s.role !== "store_admin" && s.role !== "superadmin")) throw new Error("No autorizado")
  return { store, session: s }
}

async function run<T>(fn: (ctx: Awaited<ReturnType<typeof guard>>) => Promise<T>): Promise<ActionResult<T>> {
  try {
    const ctx = await guard()
    const data = await fn(ctx)
    invalidateStore(ctx.store.id)
    return { ok: true, data }
  } catch (e) {
    const err = e as { message?: string; code?: string }
    if (err.code === "23505") return { ok: false, error: "Ya existe otro elemento con esa URL (slug). Cambiala." }
    return { ok: false, error: err.message ?? "Error inesperado" }
  }
}

const s = (v: unknown, max = 5000) => (typeof v === "string" ? v.trim().slice(0, max) : "")
const n = (v: unknown) => (v === "" || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v))
const uuidOrNull = (v: unknown) => (typeof v === "string" && /^[0-9a-f-]{36}$/.test(v) ? v : null)
const cleanSpecs = (v: unknown): Spec[] => (Array.isArray(v) ? v.map((x) => ({ label: s(x?.label, 80), value: s(x?.value, 200) })).filter((x) => x.label && x.value).slice(0, 60) : [])
const cleanStrings = (v: unknown, max = 30): string[] => (Array.isArray(v) ? v.map((x) => s(x, 200)).filter(Boolean).slice(0, max) : [])
const cleanFaqs = (v: unknown): Faq[] => (Array.isArray(v) ? v.map((x) => ({ q: s(x?.q, 300), a: s(x?.a, 3000) })).filter((x) => x.q && x.a).slice(0, 40) : [])
const cleanImages = (v: unknown): ProductImage[] =>
  Array.isArray(v) ? v.filter((x) => typeof x?.src === "string" && x.src.startsWith("https://")).map((x) => ({ src: x.src, alt: s(x.alt, 200), width: n(x.width) ?? undefined, height: n(x.height) ?? undefined })).slice(0, 20) : []
const cleanVideos = (v: unknown): ProductVideo[] =>
  Array.isArray(v)
    ? v
        .map((x) => {
          const raw = s(x?.youtubeId, 200)
          const id = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)?.[1] ?? (/^[\w-]{11}$/.test(raw) ? raw : "")
          return { youtubeId: id, title: s(x?.title, 200), uploadDate: s(x?.uploadDate, 30) || new Date().toISOString().slice(0, 10) }
        })
        .filter((x) => x.youtubeId)
        .slice(0, 10)
    : []

/* ------------------------------- Productos ------------------------------- */

export async function saveProduct(input: Record<string, unknown>) {
  return run(async ({ store }) => {
    const name = s(input.name, 200)
    if (!name) throw new Error("El nombre es obligatorio")
    const row = {
      store_id: store.id,
      name,
      slug: slugify(s(input.slug, 120) || name),
      model: s(input.model, 120),
      sku: s(input.sku, 120),
      product_type: s(input.productType, 120),
      summary: s(input.summary, 500),
      description: s(input.description, 20000),
      specs: cleanSpecs(input.specs),
      highlights: cleanStrings(input.highlights, 12),
      applications: cleanStrings(input.applications, 20),
      images: cleanImages(input.images),
      videos: cleanVideos(input.videos),
      badge: s(input.badge, 40),
      price: n(input.price),
      compare_at_price: n(input.compareAtPrice),
      currency: input.currency === "USD" ? "USD" : "ARS",
      price_note: s(input.priceNote, 60),
      show_price: input.showPrice !== false,
      stock_status: ["in_stock", "out_of_stock", "preorder", "backorder"].includes(input.stockStatus as string) ? input.stockStatus : "in_stock",
      stock_qty: n(input.stockQty),
      condition: ["new", "used", "refurbished"].includes(input.condition as string) ? input.condition : "new",
      featured: input.featured === true,
      active: input.active !== false,
      seo_title: s(input.seoTitle, 120),
      seo_description: s(input.seoDescription, 300),
      sort_order: n(input.sortOrder) ?? 0,
      category_id: uuidOrNull(input.categoryId),
      brand_id: uuidOrNull(input.brandId),
      updated_at: new Date().toISOString(),
    }
    const id = uuidOrNull(input.id)
    const q = id ? db().from(T.products).update(row).eq("id", id).eq("store_id", store.id) : db().from(T.products).insert(row)
    const { data, error } = await q.select("id").single()
    if (error) throw error
    return { id: data.id as string }
  })
}

export async function deleteProduct(id: string) {
  return run(async ({ store }) => {
    const { error } = await db().from(T.products).delete().eq("id", id).eq("store_id", store.id)
    if (error) throw error
  })
}

export async function setProductActive(id: string, active: boolean) {
  return run(async ({ store }) => {
    const { error } = await db().from(T.products).update({ active, updated_at: new Date().toISOString() }).eq("id", id).eq("store_id", store.id)
    if (error) throw error
  })
}

export async function duplicateProduct(id: string) {
  return run(async ({ store }) => {
    const { data: p, error } = await db().from(T.products).select("*").eq("id", id).eq("store_id", store.id).single()
    if (error) throw error
    const { id: _omit, created_at: _c, ...rest } = p
    const { data, error: e2 } = await db()
      .from(T.products)
      .insert({ ...rest, name: `${p.name} (copia)`, slug: `${p.slug}-copia-${Date.now().toString(36).slice(-4)}`, active: false, updated_at: new Date().toISOString() })
      .select("id")
      .single()
    if (e2) throw e2
    return { id: data.id as string }
  })
}

/** Edición rápida desde la lista: precio y stock sin entrar a la ficha. */
export async function quickUpdateProduct(id: string, patch: { price?: number | null; stockStatus?: string }) {
  return run(async ({ store }) => {
    const row: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if ("price" in patch) row.price = n(patch.price)
    if (patch.stockStatus && ["in_stock", "out_of_stock", "preorder", "backorder"].includes(patch.stockStatus)) row.stock_status = patch.stockStatus
    const { error } = await db().from(T.products).update(row).eq("id", id).eq("store_id", store.id)
    if (error) throw error
  })
}

/* ------------------------------ Categorías ------------------------------ */

export async function saveCategory(input: Record<string, unknown>) {
  return run(async ({ store }) => {
    const name = s(input.name, 120)
    if (!name) throw new Error("El nombre es obligatorio")
    const id = uuidOrNull(input.id)
    const parent = uuidOrNull(input.parentId)
    const row = {
      store_id: store.id,
      name,
      slug: slugify(s(input.slug, 120) || name),
      short_name: s(input.shortName, 60),
      description: s(input.description, 500),
      intro: s(input.intro, 5000),
      image_url: s(input.imageUrl, 500),
      seo_title: s(input.seoTitle, 120),
      seo_description: s(input.seoDescription, 300),
      faqs: cleanFaqs(input.faqs),
      sort_order: n(input.sortOrder) ?? 0,
      active: input.active !== false,
      parent_id: parent && parent !== id ? parent : null,
      updated_at: new Date().toISOString(),
    }
    const reserved = ["productos", "admin", "cuenta", "guias", "marcas", "comparar", "contacto", "empresa", "preguntas-frecuentes", "privacidad", "terminos", "og", "data", "feeds"]
    if (reserved.includes(row.slug)) throw new Error(`La URL "${row.slug}" está reservada. Elegí otra.`)
    const q = id ? db().from(T.categories).update(row).eq("id", id).eq("store_id", store.id) : db().from(T.categories).insert(row)
    const { data, error } = await q.select("id").single()
    if (error) throw error
    return { id: data.id as string }
  })
}

export async function deleteCategory(id: string) {
  return run(async ({ store }) => {
    const { error } = await db().from(T.categories).delete().eq("id", id).eq("store_id", store.id)
    if (error) throw error
  })
}

/* -------------------------------- Marcas -------------------------------- */

export async function saveBrand(input: Record<string, unknown>) {
  return run(async ({ store }) => {
    const name = s(input.name, 120)
    if (!name) throw new Error("El nombre es obligatorio")
    const id = uuidOrNull(input.id)
    const row = { store_id: store.id, name, slug: slugify(s(input.slug, 120) || name), description: s(input.description, 2000), logo_url: s(input.logoUrl, 500), sort_order: n(input.sortOrder) ?? 0, updated_at: new Date().toISOString() }
    const q = id ? db().from(T.brands).update(row).eq("id", id).eq("store_id", store.id) : db().from(T.brands).insert(row)
    const { data, error } = await q.select("id").single()
    if (error) throw error
    return { id: data.id as string }
  })
}

export async function deleteBrand(id: string) {
  return run(async ({ store }) => {
    const { error } = await db().from(T.brands).delete().eq("id", id).eq("store_id", store.id)
    if (error) throw error
  })
}

/* ------------------------- Preguntas frecuentes ------------------------- */

export async function saveFaqs(items: { id?: string; question: string; answer: string; topic: string }[]) {
  return run(async ({ store }) => {
    const clean = items.map((f, i) => ({ question: s(f.question, 300), answer: s(f.answer, 3000), topic: s(f.topic, 80), sort_order: i })).filter((f) => f.question && f.answer)
    // Reemplazo completo: es una lista corta que se edita entera.
    const { error } = await db().from(T.faqs).delete().eq("store_id", store.id)
    if (error) throw error
    if (clean.length) {
      const { error: e2 } = await db().from(T.faqs).insert(clean.map((f) => ({ ...f, store_id: store.id })))
      if (e2) throw e2
    }
  })
}

/* --------------------------------- Guías -------------------------------- */

export async function savePost(input: Record<string, unknown>) {
  return run(async ({ store }) => {
    const title = s(input.title, 200)
    if (!title) throw new Error("El título es obligatorio")
    const id = uuidOrNull(input.id)
    const row = {
      store_id: store.id,
      title,
      slug: slugify(s(input.slug, 120) || title),
      kind: s(input.kind, 40) || "Guía",
      excerpt: s(input.excerpt, 400),
      answer: s(input.answer, 800),
      body: s(input.body, 60000),
      cover_url: s(input.coverUrl, 500),
      product_slugs: cleanStrings(input.productSlugs, 12),
      faqs: cleanFaqs(input.faqs),
      seo_title: s(input.seoTitle, 120),
      seo_description: s(input.seoDescription, 300),
      published: input.published !== false,
      ...(input.publishedAt ? { published_at: s(input.publishedAt, 40) } : {}),
      updated_at: new Date().toISOString(),
    }
    const q = id ? db().from(T.posts).update(row).eq("id", id).eq("store_id", store.id) : db().from(T.posts).insert(row)
    const { data, error } = await q.select("id").single()
    if (error) throw error
    return { id: data.id as string }
  })
}

export async function deletePost(id: string) {
  return run(async ({ store }) => {
    const { error } = await db().from(T.posts).delete().eq("id", id).eq("store_id", store.id)
    if (error) throw error
  })
}

/* ------------------------------- Consultas ------------------------------ */

export async function updateInquiry(id: string, patch: { status?: string; notes?: string }) {
  return run(async ({ store }) => {
    const row: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if (patch.status && ["new", "in_progress", "answered", "closed", "spam"].includes(patch.status)) row.status = patch.status
    if (typeof patch.notes === "string") row.notes = s(patch.notes, 5000)
    const { error } = await db().from(T.inquiries).update(row).eq("id", id).eq("store_id", store.id)
    if (error) throw error
  })
}

/* ------------------------------- Pedidos -------------------------------- */

export async function updateOrderStatus(id: string, status: string) {
  return run(async ({ store }) => {
    if (!["pending", "confirmed", "paid", "shipped", "delivered", "cancelled"].includes(status)) throw new Error("Estado inválido")
    await changeOrderStatus(store, id, status as OrderStatus)
  })
}

export async function saveOrderNotes(id: string, notes: string) {
  return run(async ({ store }) => {
    const { data } = await db().from(T.orders).select("payment").eq("id", id).eq("store_id", store.id).single()
    if (!data) throw new Error("Pedido no encontrado")
    const { error } = await db().from(T.orders).update({ payment: { ...data.payment, staffNotes: s(notes, 5000) }, updated_at: new Date().toISOString() }).eq("id", id)
    if (error) throw error
  })
}

/* ---------------------------- Cobros y envíos --------------------------- */

const money = (v: unknown) => {
  const x = Number(v)
  return Number.isFinite(x) && x >= 0 ? Math.round(x * 100) / 100 : 0
}

export async function saveCheckoutSettings(input: CheckoutSettings) {
  return run(async ({ store }) => {
    const options = (Array.isArray(input.shippingOptions) ? input.shippingOptions : [])
      .map((o, i) => ({ id: slugify(s(o?.id, 40) || s(o?.label, 40)) || `opcion-${i + 1}`, label: s(o?.label, 80), description: s(o?.description, 200), price: money(o?.price), needsAddress: o?.needsAddress === true }))
      .filter((o) => o.label)
      .slice(0, 10)
    if (input.shippingMode === "options" && !options.length) throw new Error("Cargá al menos una opción de entrega o elegí “a coordinar”.")
    if (new Set(options.map((o) => o.id)).size !== options.length) options.forEach((o, i) => (o.id = `${o.id}-${i + 1}`))
    const rate = n(input.usdRate)
    if (input.usdPolicy === "convert" && !(rate && rate > 0)) throw new Error("Para vender productos en USD cargá la cotización del dólar.")
    const checkout: CheckoutSettings = {
      shippingMode: input.shippingMode === "coordinate" ? "coordinate" : "options",
      shippingOptions: options,
      freeShippingFrom: n(input.freeShippingFrom) && n(input.freeShippingFrom)! > 0 ? money(input.freeShippingFrom) : null,
      usdPolicy: input.usdPolicy === "convert" ? "convert" : "consult",
      usdRate: rate && rate > 0 ? money(rate) : null,
      manageStock: input.manageStock === true,
      instructions: s(input.instructions, 1000),
    }
    const { error } = await db().from(T.stores).update({ checkout, updated_at: new Date().toISOString() }).eq("id", store.id)
    if (error) throw error
    invalidateStore(store.id, { settings: true })
  })
}

/** La tienda conecta su propia cuenta: se valida el token contra Mercado Pago antes de guardarlo. */
export async function saveMpCredentials(input: { accessToken: string; publicKey: string; webhookSecret: string }) {
  return run(async ({ store }) => {
    const token = s(input.accessToken, 200)
    if (!/^(APP_USR|TEST)-[\w-]{20,}$/.test(token)) throw new Error("El access token empieza con APP_USR- (o TEST- para pruebas). Copialo completo desde Mercado Pago.")
    const account = await mpAccount(token).catch(() => {
      throw new Error("Mercado Pago rechazó el access token. Revisá que esté completo y activo.")
    })
    if (account.site !== "MLA") throw new Error("La cuenta de Mercado Pago tiene que ser de Argentina.")
    const { data } = await db().from(T.stores).select("payments").eq("id", store.id).single()
    const prev = (data?.payments ?? {}) as Record<string, unknown>
    const secret = s(input.webhookSecret, 200)
    const payments = {
      ...prev,
      mpAccessTokenEnc: encrypt(token),
      mpPublicKey: s(input.publicKey, 200),
      ...(secret ? { mpWebhookSecretEnc: encrypt(secret) } : {}),
      mpAccount: { id: account.id, nickname: account.nickname, email: account.email, test: account.test },
      mpUpdatedAt: new Date().toISOString(),
    }
    const { error } = await db().from(T.stores).update({ payments }).eq("id", store.id)
    if (error) throw error
    invalidateStore(store.id, { settings: true })
    return payments.mpAccount
  })
}

export async function removeMpCredentials() {
  return run(async ({ store }) => {
    const { error } = await db().from(T.stores).update({ payments: {} }).eq("id", store.id)
    if (error) throw error
    invalidateStore(store.id, { settings: true })
  })
}

/* --------------------------- Clientes y equipo -------------------------- */

export async function setCustomerActive(id: string, active: boolean) {
  return run(async ({ store }) => {
    const { error } = await db().from(T.users).update({ active }).eq("id", id).eq("store_id", store.id).eq("role", "customer")
    if (error) throw error
  })
}

export async function changeOwnPassword(current: string, next: string) {
  return run(async ({ session }) => {
    if (session.role === "superadmin") throw new Error("El superadmin cambia su clave desde la plataforma")
    const problem = passwordProblem(next)
    if (problem) throw new Error(problem)
    const { data } = await db().from(T.users).select("password_hash").eq("id", session.userId).single()
    const { verifyPassword } = await import("@/lib/password")
    if (!data || !(await verifyPassword(current, data.password_hash))) throw new Error("La contraseña actual no es correcta")
    await setPassword(session.userId, next)
  })
}

/* ------------------------------ Mi tienda ------------------------------ */

const OWN_SECTIONS = ["branding", "contact", "seo", "content"] as const
type OwnSection = (typeof OWN_SECTIONS)[number]

/**
 * Configuración de la tienda desde su propio panel. Solo para tiendas
 * autogestionadas (alta desde la landing): en las demás la marca la maneja el
 * superadmin. Lo que el plan no incluye se guarda igual y se ignora al mostrar.
 */
export async function saveOwnStoreSection(section: OwnSection, value: Record<string, unknown>) {
  return run(async ({ store }) => {
    if (!store.selfService) throw new Error("La configuración de esta tienda la maneja tu proveedor.")
    if (!OWN_SECTIONS.includes(section)) throw new Error("Sección inválida")
    if (JSON.stringify(value).length > 200_000) throw new Error("Demasiado contenido")
    const { error } = await db().from(T.stores).update({ [section]: value, updated_at: new Date().toISOString() }).eq("id", store.id)
    if (error) throw error
    invalidateStore(store.id, { settings: true })
  })
}

export async function saveOwnStoreBasics(input: { name: string; salesMode: string }) {
  return run(async ({ store }) => {
    if (!store.selfService) throw new Error("La configuración de esta tienda la maneja tu proveedor.")
    const name = s(input.name, 80)
    if (!name) throw new Error("El nombre no puede quedar vacío.")
    const sales_mode = (["catalog", "cart", "mercadopago"].includes(input.salesMode) ? input.salesMode : "catalog") as SalesMode
    if (!planAllowsSales(store.plan, sales_mode)) {
      // Se acepta solo si ya estaba guardado (bajó de plan): no se aplica, pero vuelve si sube de plan.
      const { data: cur, error: e1 } = await db().from(T.stores).select("sales_mode").eq("id", store.id).single()
      if (e1) throw e1
      if (cur.sales_mode !== sales_mode) throw new Error(`Esa forma de venta está disponible desde el plan ${planForSales(sales_mode)}.`)
    }
    const { error } = await db().from(T.stores).update({ name, legal_name: name, sales_mode, updated_at: new Date().toISOString() }).eq("id", store.id)
    if (error) throw error
    invalidateStore(store.id, { settings: true })
  })
}

/* ------------------------- Notificaciones push ------------------------- */

/** Envía una notificación a los visitantes suscriptos de la tienda. No toca la caché. */
export async function sendPushNotification(input: { title: string; message: string; url: string }): Promise<ActionResult<{ id: string }>> {
  try {
    const { store } = await guard()
    if (!planAllowsPush(store.plan)) throw new Error(`Las notificaciones push están disponibles desde el plan ${planForPush()}.`)
    const title = s(input.title, 65)
    const message = s(input.message, 240)
    if (!title || !message) throw new Error("Completá el título y el mensaje.")
    // El enlace tiene que ser de la propia tienda: una ruta (/productos) o la URL completa.
    let url = store.url
    const raw = s(input.url, 500)
    if (raw) {
      const target = new URL(raw, store.url)
      if (target.origin !== new URL(store.url).origin) throw new Error("El enlace tiene que ser de tu tienda.")
      url = target.toString()
    }
    const data = await sendStorePush(store.id, { title, message, url })
    return { ok: true, data }
  } catch (e) {
    return { ok: false, error: (e as Error).message ?? "Error inesperado" }
  }
}
