import { PageHeader } from "@/components/admin/ui"
import { NewStoreForm } from "@/components/admin/new-store-form"
import { storeHostSuffix } from "@/lib/hosts"

export default function NewStorePage() {
  return (
    <>
      <PageHeader title="Nueva tienda" back={{ href: "/superadmin", label: "Tiendas" }} lead="Se crea en borrador (no indexa en Google) hasta que la actives." />
      <NewStoreForm hostSuffix={storeHostSuffix()} />
    </>
  )
}
