import { notFound } from "next/navigation"
import { storeFromParams, type HostParams } from "@/lib/page"
import { getFaqs } from "@/lib/catalog"
import { faqJsonLd, pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/store/page-hero"
import { FaqList } from "@/components/store/faq-list"
import { JsonLd } from "@/components/store/json-ld"
import { WhatsappButton } from "@/components/store/ui"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, { title: "Preguntas frecuentes", description: `Respuestas a las consultas más comunes sobre ${store.name}: productos, envíos, pagos y garantía.`, path: "/preguntas-frecuentes" })
}

export default async function FaqPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  if (!store.modules.faq) notFound()
  const faqs = await getFaqs(store.id)
  const groups = [...new Set(faqs.map((f) => f.topic || "General"))].map((topic) => ({
    topic,
    items: faqs.filter((f) => (f.topic || "General") === topic).map((f) => ({ q: f.question, a: f.answer })),
  }))
  return (
    <>
      <JsonLd data={faqJsonLd(faqs.map((f) => ({ q: f.question, a: f.answer })))} />
      <PageHero store={store} path="/preguntas-frecuentes" crumbs={[{ name: "Preguntas frecuentes" }]} title="Preguntas frecuentes" />
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-10 md:px-6 md:py-16">
        {groups.map((g) => (
          <section key={g.topic}>
            {groups.length > 1 && <h2 className="mb-5 font-display text-3xl font-bold">{g.topic}</h2>}
            <FaqList items={g.items} />
          </section>
        ))}
        {faqs.length === 0 && <p className="text-muted">Todavía no hay preguntas cargadas.</p>}
        <div className="rounded-brand bg-ink p-6 text-on-ink md:p-8">
          <p className="font-display text-2xl font-bold">¿No encontraste tu respuesta?</p>
          <WhatsappButton className="mt-4">Preguntanos por WhatsApp</WhatsappButton>
        </div>
      </div>
    </>
  )
}
