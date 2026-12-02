import { storeFromParams, type HostParams } from "@/lib/page"
import { ResetForm } from "@/components/reset-form"
import { LoginCard } from "@/components/admin/login-card"

export const metadata = { title: "Panel · Nueva contraseña", robots: { index: false, follow: false } }

export default async function AdminReset({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return (
    <LoginCard title="Nueva contraseña" subtitle={store.name}>
      <ResetForm endpoint="/api/account/reset" redirectTo="/admin" />
    </LoginCard>
  )
}
