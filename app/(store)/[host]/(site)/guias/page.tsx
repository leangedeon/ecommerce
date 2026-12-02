import { notFound } from "next/navigation"
import { storeFromParams, type HostParams } from "@/lib/page"
import { getPosts } from "@/lib/catalog"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/store/page-hero"
import { PostCard } from "@/components/store/post-card"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, { title: "Guías y comparativas", description: `Guías de compra, comparativas y consejos del equipo de ${store.name}.`, path: "/guias" })
}

export default async function GuidesPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  if (!store.modules.guides) notFound()
  const posts = await getPosts(store.id)
  return (
    <>
      <PageHero store={store} path="/guias" crumbs={[{ name: "Guías" }]} title="Guías y comparativas" lead="Respuestas claras a lo que más nos preguntan." />
      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-10 md:grid-cols-3 md:gap-6 md:px-6 md:py-16">
        {posts.map((p) => <PostCard key={p.id} post={p} />)}
      </section>
    </>
  )
}
