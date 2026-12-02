import { notFound } from "next/navigation"
import { storeFromParams } from "@/lib/page"
import { getBrand, getCategories, getProducts } from "@/lib/catalog"
import { itemListJsonLd, pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/store/page-hero"
import { Catalog } from "@/components/store/catalog"
import { JsonLd } from "@/components/store/json-ld"

type Params = Promise<{ host: string; marca: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const store = await storeFromParams(params)
  const brand = await getBrand(store.id, (await params).marca)
  if (!brand) return {}
  return pageMetadata(store, {
    title: `${brand.name} en ${store.name}`,
    description: brand.description || `Productos ${brand.name} disponibles en ${store.name}.`,
    path: `/marcas/${brand.slug}`,
  })
}

export default async function BrandPage({ params }: { params: Params }) {
  const store = await storeFromParams(params)
  if (!store.modules.brands) notFound()
  const brand = await getBrand(store.id, (await params).marca)
  if (!brand) notFound()
  const [products, categories] = await Promise.all([getProducts(store.id), getCategories(store.id)])
  return (
    <>
      <JsonLd data={itemListJsonLd(store, brand.name, products.filter((p) => p.brandId === brand.id))} />
      <PageHero store={store} path={`/marcas/${brand.slug}`} crumbs={[{ name: "Marcas" }, { name: brand.name }]} title={brand.name} lead={brand.description} />
      <Catalog store={store} products={products} categories={categories} locked={{ kind: "brand", id: brand.id }} />
    </>
  )
}
