import { storeFromParams, type HostParams } from "@/lib/page"
import { adminFaqs } from "@/lib/admin-data"
import { PageHeader } from "@/components/admin/ui"
import { FaqEditor } from "@/components/admin/faq-editor"

export default async function FaqAdmin({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const faqs = await adminFaqs(store.id)
  return (
    <>
      <PageHeader title="Preguntas frecuentes" />
      <FaqEditor initial={faqs.map((f) => ({ question: f.question, answer: f.answer, topic: f.topic }))} />
    </>
  )
}
