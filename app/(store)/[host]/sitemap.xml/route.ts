import { storeForRoute, notFoundResponse, cdnCache, type HostCtx } from "@/lib/route"
import { getBrands, getCategories, getPosts, getProducts } from "@/lib/catalog"

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")

export async function GET(_: Request, ctx: HostCtx) {
  const store = await storeForRoute(ctx)
  if (!store) return notFoundResponse()
  const [products, categories, brands, posts] = await Promise.all([getProducts(store.id), getCategories(store.id), getBrands(store.id), getPosts(store.id)])
  const m = store.modules
  const now = new Date().toISOString()
  const urls: { loc: string; lastmod?: string; priority: number; images?: string[] }[] = [
    { loc: "/", priority: 1 },
    { loc: "/productos", priority: 0.9 },
    ...categories.map((c) => ({ loc: `/${c.slug}`, priority: 0.8 })),
    ...products.map((p) => ({ loc: `/productos/${p.slug}`, lastmod: p.updatedAt, priority: 0.7, images: p.images.map((i) => i.src) })),
    ...(m.brands ? brands.map((b) => ({ loc: `/marcas/${b.slug}`, priority: 0.5 })) : []),
    ...(m.guides ? [{ loc: "/guias", priority: 0.6 }, ...posts.map((p) => ({ loc: `/guias/${p.slug}`, lastmod: p.updatedAt, priority: 0.6 }))] : []),
    ...(m.faq ? [{ loc: "/preguntas-frecuentes", priority: 0.5 }] : []),
    { loc: "/empresa", priority: 0.4 },
    { loc: "/contacto", priority: 0.5 },
  ]
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    (u) =>
      `<url><loc>${esc(store.url + u.loc)}</loc><lastmod>${u.lastmod ?? now}</lastmod><priority>${u.priority}</priority>${(u.images ?? []).map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`).join("")}</url>`,
  )
  .join("\n")}
</urlset>`
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", ...cdnCache } })
}
