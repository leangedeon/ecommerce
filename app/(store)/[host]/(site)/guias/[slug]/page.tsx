import Image from "next/image"
import { notFound } from "next/navigation"
import { storeFromParams } from "@/lib/page"
import { getPost, getProducts } from "@/lib/catalog"
import { articleJsonLd, faqJsonLd, ogPath, pageMetadata } from "@/lib/seo"
import { formatDate } from "@/lib/utils"
import { PageHero } from "@/components/store/page-hero"
import { JsonLd } from "@/components/store/json-ld"
import { Markdown, headingsOf } from "@/components/store/markdown"
import { FaqList } from "@/components/store/faq-list"
import { ProductCard } from "@/components/store/product-card"
import { WhatsappButton } from "@/components/store/ui"

type Params = Promise<{ host: string; slug: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const store = await storeFromParams(params)
  const post = await getPost(store.id, (await params).slug)
  if (!post) return {}
  return pageMetadata(store, { title: post.seoTitle || post.title, description: post.seoDescription || post.excerpt, path: `/guias/${post.slug}`, ogImage: post.coverUrl || ogPath("guia", post.slug) })
}

export default async function GuidePage({ params }: { params: Params }) {
  const store = await storeFromParams(params)
  if (!store.modules.guides) notFound()
  const post = await getPost(store.id, (await params).slug)
  if (!post) notFound()
  const products = (await getProducts(store.id)).filter((p) => post.productSlugs.includes(p.slug))
  const toc = headingsOf(post.body)
  const minutes = Math.max(1, Math.round(post.body.split(/\s+/).length / 220))

  return (
    <>
      <JsonLd data={articleJsonLd(store, post)} />
      {post.faqs.length > 0 && <JsonLd data={faqJsonLd(post.faqs)} />}
      <PageHero store={store} path={`/guias/${post.slug}`} crumbs={[{ name: "Guías", href: "/guias" }, { name: post.title }]} title={post.title} lead={post.excerpt}>
        <p className="mt-5 text-sm text-on-ink/50">
          {post.kind} · Actualizado el <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time> · {minutes} min de lectura
        </p>
      </PageHero>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 md:px-6 md:py-16 lg:grid-cols-[1fr_300px] lg:gap-12">
        <article className="min-w-0">
          {post.coverUrl && (
            <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-brand">
              <Image src={post.coverUrl} alt="" fill priority sizes="(min-width:1024px) 800px, 100vw" className="object-cover" />
            </div>
          )}
          {post.answer && (
            <div className="rounded-brand bg-signal-soft p-5 text-[#1a1a1a] md:p-6">
              <p className="text-xs font-bold uppercase tracking-wider">Respuesta corta</p>
              <p className="mt-2 text-lg">{post.answer}</p>
            </div>
          )}
          <Markdown source={post.body} />
          {post.faqs.length > 0 && (
            <section className="mt-12">
              <h2 className="mb-5 font-display text-3xl font-bold">Preguntas frecuentes</h2>
              <FaqList items={post.faqs} />
            </section>
          )}
        </article>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {toc.length > 2 && (
            <nav aria-label="En esta guía" className="hidden rounded-brand bg-surface p-5 ring-1 ring-line lg:block">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">En esta guía</p>
              <ol className="mt-3 space-y-2 text-sm">
                {toc.map((h) => <li key={h.id}><a href={`#${h.id}`} className="hover:underline">{h.text}</a></li>)}
              </ol>
            </nav>
          )}
          <div className="rounded-brand bg-ink p-5 text-on-ink">
            <p className="font-display text-xl font-bold">¿Te ayudamos a elegir?</p>
            <WhatsappButton text={`Leí la guía "${post.title}" y tengo una consulta.`} className="mt-4 h-11 w-full text-sm">Hablar con un asesor</WhatsappButton>
          </div>
        </aside>
      </div>
      {products.length > 0 && (
        <section className="bg-surface py-12 md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <h2 className="mb-6 font-display text-3xl font-bold md:mb-8">Productos mencionados</h2>
            <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          </div>
        </section>
      )}
    </>
  )
}
