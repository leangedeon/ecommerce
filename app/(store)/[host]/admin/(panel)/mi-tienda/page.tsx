import { notFound } from "next/navigation"
import { storeFromParams, type HostParams } from "@/lib/page"
import { getStoreRowById } from "@/lib/stores"
import { normalizeStore } from "@/lib/defaults"
import { planById } from "@/lib/plans"
import { platformUrl } from "@/lib/platform"
import { PageHeader } from "@/components/admin/ui"
import { OwnStoreEditor } from "@/components/admin/own-store-editor"

export const metadata = { title: "Mi tienda" }

export default async function MyStorePage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  if (!store.selfService) notFound()
  const row = await getStoreRowById(store.id)
  if (!row) notFound()
  // Lo guardado tal cual (sin los recortes del plan), para no perder nada al editar.
  const saved = normalizeStore(row, { asSaved: true })
  return (
    <>
      <PageHeader
        title="Mi tienda"
        lead={`Marca, contacto y textos. Plan ${planById(store.plan)?.name ?? store.plan}.`}
        actions={
          <a href={`${platformUrl()}/cuenta`} className="inline-flex h-11 items-center rounded-lg bg-white px-4 text-sm font-semibold ring-1 ring-zinc-300">
            Plan y pagos
          </a>
        }
      />
      <OwnStoreEditor store={store} rawSalesMode={saved.salesMode} rawBranding={saved.branding} rawContent={saved.content} />
    </>
  )
}
