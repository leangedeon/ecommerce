import Link from "next/link"
import { storeFromParams, type HostParams } from "@/lib/page"
import { adminInquiries } from "@/lib/admin-data"
import { formatDate, cn } from "@/lib/utils"
import { Badge, EmptyState, PageHeader } from "@/components/admin/ui"
import { inquiryStatus } from "@/components/admin/inquiry-tools"

const tabs = [["all", "Todas"], ["new", "Nuevas"], ["in_progress", "En proceso"], ["answered", "Respondidas"], ["closed", "Cerradas"]] as const

export default async function InquiriesAdmin({ params, searchParams }: { params: HostParams; searchParams: Promise<{ estado?: string }> }) {
  const store = await storeFromParams(params)
  const estado = (await searchParams).estado ?? "all"
  const list = await adminInquiries(store.id, estado)
  return (
    <>
      <PageHeader title="Consultas" lead="Las que llegan por el formulario de contacto y desde las fichas de producto." />
      <nav className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0" aria-label="Estado">
        {tabs.map(([k, l]) => (
          <Link key={k} href={k === "all" ? "/admin/consultas" : `/admin/consultas?estado=${k}`} className={cn("flex h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium", estado === k ? "bg-zinc-900 text-white" : "bg-white ring-1 ring-zinc-200")}>
            {l}
          </Link>
        ))}
      </nav>
      {list.length ? (
        <ul className="divide-y divide-zinc-100 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-zinc-200">
          {list.map((q) => (
            <li key={q.id}>
              <Link href={`/admin/consultas/${q.id}`} className="flex gap-3 px-4 py-3.5 hover:bg-zinc-50">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={cn("truncate", q.status === "new" ? "font-bold" : "font-medium")}>{q.name}</span>
                    {q.company && <span className="hidden truncate text-sm text-zinc-500 sm:inline">· {q.company}</span>}
                  </div>
                  <p className="truncate text-sm text-zinc-600">{q.subject}</p>
                  <p className="truncate text-sm text-zinc-500">{q.message}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="text-xs text-zinc-400">{formatDate(q.created_at, { day: "numeric", month: "short" })}</span>
                  <Badge tone={inquiryStatus[q.status].tone}>{inquiryStatus[q.status].label}</Badge>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No hay consultas" text="Cuando alguien complete el formulario aparece acá, y te llega un aviso por email." />
      )}
    </>
  )
}
