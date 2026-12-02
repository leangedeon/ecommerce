import { storeFromParams, type HostParams } from "@/lib/page"
import { pageMetadata } from "@/lib/seo"
import { ResetForm } from "@/components/reset-form"
import { AccountCard } from "@/components/store/account-shell"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, { title: "Nueva contraseña", description: "Elegí una nueva contraseña.", path: "/cuenta/restablecer", noindex: true })
}

export default async function ResetPage({ params }: { params: HostParams }) {
  await storeFromParams(params)
  return (
    <AccountCard title="Nueva contraseña">
      <ResetForm endpoint="/api/account/reset" redirectTo="/cuenta" />
    </AccountCard>
  )
}
