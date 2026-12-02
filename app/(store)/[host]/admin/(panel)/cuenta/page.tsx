import { storeFromParams, type HostParams } from "@/lib/page"
import { requireStaff } from "@/lib/auth"
import { Card, PageHeader } from "@/components/admin/ui"
import { ChangePassword } from "@/components/admin/change-password"

export default async function StaffAccount({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const s = await requireStaff(store.id)
  return (
    <>
      <PageHeader title="Mi cuenta" lead={s.email} />
      <div className="max-w-lg space-y-6">
        {s.role === "superadmin" ? (
          <Card><p className="text-sm text-zinc-600">Entraste como superadmin. Tu clave se cambia desde la plataforma.</p></Card>
        ) : (
          <Card title="Cambiar contraseña"><ChangePassword /></Card>
        )}
        <Card title="¿Necesitás cambiar algo de la marca?">
          <p className="text-sm text-zinc-600">El logo, los colores, los datos de contacto, el WhatsApp y el SEO general los configura tu proveedor. Escribile y lo actualiza al momento.</p>
        </Card>
      </div>
    </>
  )
}
