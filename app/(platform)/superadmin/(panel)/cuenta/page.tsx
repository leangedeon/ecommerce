import { requireSuperadmin } from "@/lib/auth"
import { Card, PageHeader } from "@/components/admin/ui"
import { PlatformPassword } from "@/components/admin/platform-password"

export default async function PlatformAccount() {
  const s = await requireSuperadmin()
  return (
    <>
      <PageHeader title="Mi cuenta" lead={s.email} />
      <div className="max-w-lg">
        <Card title="Cambiar contraseña"><PlatformPassword /></Card>
      </div>
    </>
  )
}
