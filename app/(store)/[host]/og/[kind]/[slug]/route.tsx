import { storeForRoute, notFoundResponse } from "@/lib/route"
import { storeOg } from "@/lib/og"
import { getCategory, getPost, getProduct } from "@/lib/catalog"

/** OG generada para productos, guías y categorías sin imagen propia. */
export async function GET(_: Request, ctx: { params: Promise<{ host: string; kind: string; slug: string }> }) {
  const store = await storeForRoute(ctx)
  if (!store) return notFoundResponse()
  const { kind, slug } = await ctx.params
  if (kind === "producto") {
    const p = await getProduct(store.id, slug)
    if (!p) return notFoundResponse()
    return storeOg(store, { title: p.name, kicker: [p.brand?.name, p.productType].filter(Boolean).join(" · "), image: p.images[0]?.src })
  }
  if (kind === "guia") {
    const p = await getPost(store.id, slug)
    return p ? storeOg(store, { title: p.title, kicker: p.kind, image: p.coverUrl || undefined }) : notFoundResponse()
  }
  if (kind === "categoria") {
    const c = await getCategory(store.id, slug)
    return c ? storeOg(store, { title: c.name, kicker: store.content.catalogLabel, image: c.imageUrl || undefined }) : notFoundResponse()
  }
  return notFoundResponse()
}
