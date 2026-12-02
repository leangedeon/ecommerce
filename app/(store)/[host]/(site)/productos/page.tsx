import { storeFromParams, type HostParams } from "@/lib/page"
import { getCategories, getProducts } from "@/lib/catalog"
import { itemListJsonLd, pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/store/page-hero"
import { Catalog } from "@/components/store/catalog"
import { CompareBar } from "@/components/store/compare"
import { JsonLd } from "@/components/store/json-ld"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, {
    title: `${store.content.catalogLabel} · catálogo completo`,
    description: `Catálogo de ${store.name}: ${store.seo.description}`,
    path: "/productos",
  })
}

export default async function ProductsPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const [products, categories] = await Promise.all([getProducts(store.id), getCategories(store.id)])
  return (
    <>
      <JsonLd data={itemListJsonLd(store, `Catálogo de ${store.name}`, products)} />
      <PageHero store={store} path="/productos" crumbs={[{ name: store.content.catalogLabel }]} title={store.content.catalogLabel} lead={store.seo.description} />
      <Catalog store={store} products={products} categories={categories} />
      {store.modules.compare && <CompareBar />}
    </>
  )
}
