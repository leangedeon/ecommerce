import Link from "next/link"
import { notFound } from "next/navigation"
import { Mail, Phone } from "lucide-react"
import { storeFromParams } from "@/lib/page"
import { adminInquiry, adminProduct } from "@/lib/admin-data"
import { formatDate, whatsappLink } from "@/lib/utils"
import { Badge, Card, PageHeader } from "@/components/admin/ui"
import { InquiryTools } from "@/components/admin/inquiry-tools"
import { inquiryStatusOf } from "@/lib/inquiry-status"
import { WhatsappIcon } from "@/components/store/ui"

export default async function InquiryDetail({ params }: { params: Promise<{ host: string; id: string }> }) {
  const store = await storeFromParams(params)
  const q = await adminInquiry(store.id, (await params).id)
  if (!q) notFound()
  const product = q.product_id ? await adminProduct(store.id, q.product_id) : null
  const phone = q.phone.replace(/\D/g, "")
  const waNumber = phone.startsWith("54") ? phone : `549${phone.replace(/^0/, "").replace(/^(\d{2,4})15/, "$1")}`
  const meta = q.meta as { province?: string; page?: string; attribution?: Record<string, string> }
  const greeting = `Hola ${q.name.split(" ")[0]}! Te escribo de ${store.name} por tu consulta${product ? ` sobre ${product.name}` : ""}.`

  return (
    <>
      <PageHeader title={q.name} lead={formatDate(q.created_at, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })} back={{ href: "/admin/consultas", label: "Consultas" }} actions={<Badge tone={inquiryStatusOf(q.status).tone}>{inquiryStatusOf(q.status).label}</Badge>} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card title={q.subject || "Consulta"}>
            <p className="whitespace-pre-line text-zinc-800">{q.message}</p>
            {product && (
              <Link href={`/admin/productos/${product.id}`} className="mt-4 inline-flex text-sm font-semibold underline">
                Producto: {product.name}
              </Link>
            )}
          </Card>
          <div className="grid gap-3 sm:grid-cols-3">
            {phone && (
              <a href={whatsappLink(waNumber, greeting)} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-lg bg-[#0e7a3e] font-semibold text-white">
                <WhatsappIcon className="h-5 w-5" /> WhatsApp
              </a>
            )}
            <a href={`mailto:${q.email}?subject=${encodeURIComponent(`Re: ${q.subject || "Tu consulta"} · ${store.name}`)}&body=${encodeURIComponent(`${greeting}\n\n`)}`} className="flex h-12 items-center justify-center gap-2 rounded-lg bg-zinc-900 font-semibold text-white">
              <Mail className="h-4 w-4" /> Responder email
            </a>
            {phone && (
              <a href={`tel:${q.phone}`} className="flex h-12 items-center justify-center gap-2 rounded-lg bg-white font-semibold ring-1 ring-zinc-300">
                <Phone className="h-4 w-4" /> Llamar
              </a>
            )}
          </div>
        </div>
        <div className="space-y-6">
          <Card title="Datos de contacto">
            <dl className="space-y-2 text-sm">
              {[["Email", q.email], ["Teléfono", q.phone], ["Empresa", q.company], ["Provincia", meta.province], ["Origen", q.source === "product" ? "Ficha de producto" : "Formulario"], ["Página", meta.page]].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3"><dt className="text-zinc-500">{k}</dt><dd className="break-all text-right font-medium">{v}</dd></div>
              ))}
            </dl>
            {meta.attribution && Object.keys(meta.attribution).length > 1 && (
              <details className="mt-4 text-xs text-zinc-500">
                <summary className="cursor-pointer font-medium">De dónde vino (campaña)</summary>
                <dl className="mt-2 space-y-1">{Object.entries(meta.attribution).map(([k, v]) => <div key={k} className="flex justify-between gap-2"><dt>{k}</dt><dd className="break-all text-right">{v}</dd></div>)}</dl>
              </details>
            )}
          </Card>
          <Card title="Seguimiento">
            <InquiryTools id={q.id} status={q.status} notes={q.notes} />
          </Card>
        </div>
      </div>
    </>
  )
}
