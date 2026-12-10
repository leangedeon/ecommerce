import { notFound } from "next/navigation"
import { storeFromParams, type HostParams } from "@/lib/page"
import { PageHeader } from "@/components/admin/ui"
import { PushForm } from "@/components/admin/push-form"

export const metadata = { title: "Notificaciones" }

export default async function PushAdmin({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  // Solo planes Premium y Enterprise (y con OneSignal configurado).
  if (!store.push) notFound()
  return (
    <>
      <PageHeader title="Notificaciones push" lead="Avisá de ofertas y novedades a los visitantes que se suscribieron desde tu tienda." />
      <PushForm storeName={store.name} storeUrl={store.url} />
    </>
  )
}
