import { notFound } from "next/navigation"
import { storeFromParams } from "@/lib/page"
import { getCategories, getCategory, getProducts } from "@/lib/catalog"
import { faqJsonLd, itemListJsonLd, ogPath, pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/store/page-hero"
import { Catalog } from "@/components/store/catalog"
import { CompareBar } from "@/components/store/compare"
import { FaqList } from "@/components/store/faq-list"
import { JsonLd } from "@/components/store/json-ld"

type Params = Promise<{ host: string; categoria: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const store = await storeFromParams(params)
  const cat = await getCategory(store.id, (await params).categoria)
  if (!cat) return {}
  return pageMetadata(store, {
    title: cat.seoTitle || cat.name,
    description: cat.seoDescription || cat.description || cat.intro,
    path: `/${cat.slug}`,
    ogImage: cat.imageUrl || ogPath("categoria", cat.slug),
  })
}

export default async function CategoryPage({ params }: { params: Params }) {
  const store = await storeFromParams(params)
  const cat = await getCategory(store.id, (await params).categoria)
  if (!cat) notFound()
  const [products, categories] = await Promise.all([getProducts(store.id), getCategories(store.id)])
  const parent = cat.parentId ? categories.find((c) => c.id === cat.parentId) : null
  const items = products.filter((p) => p.categoryId === cat.id || categories.find((c) => c.id === p.categoryId)?.parentId === cat.id)

  return (
    <>
      <JsonLd data={itemListJsonLd(store, cat.name, items)} />
      {cat.faqs.length > 0 && <JsonLd data={faqJsonLd(cat.faqs)} />}
      <PageHero
        store={store}
        path={`/${cat.slug}`}
        crumbs={[{ name: store.content.catalogLabel, href: "/productos" }, ...(parent ? [{ name: parent.name, href: `/${parent.slug}` }] : []), { name: cat.name }]}
        title={cat.name}
        lead={cat.description}
      />
      <Catalog store={store} products={products} categories={categories} locked={{ kind: "category", id: cat.id }} />
      {(cat.intro || cat.faqs.length > 0) && (
        <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 md:px-6 md:pb-24 lg:grid-cols-[1fr_1.2fr]">
          {cat.intro && (
            <div>
              <h2 className="font-display text-3xl font-bold">{cat.name}</h2>
              <p className="mt-4 whitespace-pre-line text-muted">{cat.intro}</p>
            </div>
          )}
          {cat.faqs.length > 0 && <FaqList items={cat.faqs} />}
        </section>
      )}
      {store.modules.compare && <CompareBar />}
    </>
  )
}
