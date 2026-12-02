import "server-only"
import { cache } from "react"
import { unstable_cache } from "next/cache"
import { db, T } from "@/lib/db"
import { tags } from "@/lib/cache"
import type { Brand, Category, FaqItem, Post, Product } from "@/lib/types"

/* ------------------------------------------------------------------ */
/* Mapeo de filas (snake_case) a objetos de la app (camelCase)          */
/* ------------------------------------------------------------------ */

type Row = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

export const mapCategory = (r: Row): Category => ({
  id: r.id,
  parentId: r.parent_id,
  slug: r.slug,
  name: r.name,
  shortName: r.short_name || r.name,
  description: r.description,
  intro: r.intro,
  imageUrl: r.image_url,
  seoTitle: r.seo_title,
  seoDescription: r.seo_description,
  faqs: r.faqs ?? [],
  sortOrder: r.sort_order,
  active: r.active,
})

export const mapBrand = (r: Row): Brand => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  description: r.description,
  logoUrl: r.logo_url,
  sortOrder: r.sort_order,
})

export const mapProduct = (r: Row, cats?: Map<string, Category>, brands?: Map<string, Brand>): Product => {
  const c = r.category_id ? cats?.get(r.category_id) : undefined
  const b = r.brand_id ? brands?.get(r.brand_id) : undefined
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    model: r.model,
    sku: r.sku,
    productType: r.product_type,
    summary: r.summary,
    description: r.description,
    specs: r.specs ?? [],
    highlights: r.highlights ?? [],
    applications: r.applications ?? [],
    images: r.images ?? [],
    videos: r.videos ?? [],
    badge: r.badge,
    price: r.price === null ? null : Number(r.price),
    compareAtPrice: r.compare_at_price === null ? null : Number(r.compare_at_price),
    currency: r.currency,
    priceNote: r.price_note,
    showPrice: r.show_price,
    stockStatus: r.stock_status,
    stockQty: r.stock_qty,
    condition: r.condition,
    featured: r.featured,
    active: r.active,
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
    sortOrder: r.sort_order,
    categoryId: r.category_id,
    brandId: r.brand_id,
    category: c ? { id: c.id, slug: c.slug, name: c.name } : null,
    brand: b ? { id: b.id, slug: b.slug, name: b.name } : null,
    updatedAt: r.updated_at,
  }
}

export const mapPost = (r: Row): Post => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  kind: r.kind,
  excerpt: r.excerpt,
  answer: r.answer,
  body: r.body,
  coverUrl: r.cover_url,
  productSlugs: r.product_slugs ?? [],
  faqs: r.faqs ?? [],
  seoTitle: r.seo_title,
  seoDescription: r.seo_description,
  published: r.published,
  publishedAt: r.published_at,
  updatedAt: r.updated_at,
})

/* ------------------------------------------------------------------ */
/* Lecturas del sitio público (cacheadas por tienda)                    */
/* ------------------------------------------------------------------ */

function cached<T>(storeId: string, key: string, fn: () => Promise<T>) {
  return unstable_cache(fn, [key, storeId], { tags: [tags.store(storeId)], revalidate: 3600 })()
}

async function must<T>(p: PromiseLike<{ data: T | null; error: unknown }>): Promise<T> {
  const { data, error } = await p
  if (error) throw error
  return (data ?? []) as T
}

export const getCategories = cache((storeId: string) =>
  cached(storeId, "categories", async () => {
    const rows = await must<Row[]>(
      db().from(T.categories).select("*").eq("store_id", storeId).eq("active", true).order("sort_order").order("name"),
    )
    return rows.map(mapCategory)
  }),
)

export const getBrands = cache((storeId: string) =>
  cached(storeId, "brands", async () => {
    const rows = await must<Row[]>(db().from(T.brands).select("*").eq("store_id", storeId).order("sort_order").order("name"))
    return rows.map(mapBrand)
  }),
)

export const getProducts = cache((storeId: string) =>
  cached(storeId, "products", async () => {
    const [rows, cats, brands] = await Promise.all([
      must<Row[]>(
        db().from(T.products).select("*").eq("store_id", storeId).eq("active", true).order("sort_order").order("name"),
      ),
      getCategories(storeId),
      getBrands(storeId),
    ])
    const cMap = new Map(cats.map((c) => [c.id, c]))
    const bMap = new Map(brands.map((b) => [b.id, b]))
    return rows.map((r) => mapProduct(r, cMap, bMap))
  }),
)

export const getFaqs = cache((storeId: string) =>
  cached(storeId, "faqs", async () => {
    const rows = await must<Row[]>(db().from(T.faqs).select("*").eq("store_id", storeId).order("sort_order"))
    return rows.map((r): FaqItem => ({ id: r.id, question: r.question, answer: r.answer, topic: r.topic, sortOrder: r.sort_order }))
  }),
)

export const getPosts = cache((storeId: string) =>
  cached(storeId, "posts", async () => {
    const rows = await must<Row[]>(
      db().from(T.posts).select("*").eq("store_id", storeId).eq("published", true).order("published_at", { ascending: false }),
    )
    return rows.map(mapPost)
  }),
)

export async function getProduct(storeId: string, slug: string) {
  return (await getProducts(storeId)).find((p) => p.slug === slug) ?? null
}

export async function getCategory(storeId: string, slug: string) {
  return (await getCategories(storeId)).find((c) => c.slug === slug) ?? null
}

export async function getBrand(storeId: string, slug: string) {
  return (await getBrands(storeId)).find((b) => b.slug === slug) ?? null
}

export async function getPost(storeId: string, slug: string) {
  return (await getPosts(storeId)).find((p) => p.slug === slug) ?? null
}

export function relatedProducts(all: Product[], product: Product, n = 3) {
  const same = all.filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
  const rest = all.filter((p) => p.id !== product.id && p.categoryId !== product.categoryId)
  return [...same, ...rest].slice(0, n)
}
