import { notFound } from "next/navigation"
import { storeFromParams, type HostParams } from "@/lib/page"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/store/page-hero"
import { CompareTable } from "@/components/store/compare-table"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, { title: "Comparar productos", description: `Compará productos de ${store.name} lado a lado.`, path: "/comparar", noindex: true })
}

export default async function ComparePage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  if (!store.modules.compare) notFound()
  return (
    <>
      <PageHero store={store} path="/comparar" crumbs={[{ name: "Comparar" }]} title="Comparar" lead="Hasta 3 productos lado a lado." />
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
        <CompareTable />
      </section>
    </>
  )
}
