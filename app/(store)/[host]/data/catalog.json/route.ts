import { storeForRoute, notFoundResponse, cdnCache, type HostCtx } from "@/lib/route"
import { getProducts } from "@/lib/catalog"

/** Índice liviano para el buscador ⌘K (solo lo descarga quien abre el buscador). */
export async function GET(_: Request, ctx: HostCtx) {
  const store = await storeForRoute(ctx)
  if (!store) return notFoundResponse()
  const products = await getProducts(store.id)
  return Response.json(
    products.map((p) => ({ slug: p.slug, name: p.name, model: p.model, sku: p.sku, brand: p.brand?.name ?? "", type: p.productType, category: p.category?.name ?? "", image: p.images[0]?.src ?? "" })),
    { headers: cdnCache },
  )
}
