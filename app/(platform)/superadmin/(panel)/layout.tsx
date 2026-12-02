import { requireSuperadmin } from "@/lib/auth"
import { AdminShell } from "@/components/admin/shell"
import { platform } from "@/lib/platform"

export const dynamic = "force-dynamic"

export default async function SuperadminLayout({ children }: { children: React.ReactNode }) {
  const s = await requireSuperadmin()
  return (
    <AdminShell
      nav={[
        { href: "/superadmin", label: "Tiendas", icon: "Store", mobile: true },
        { href: "/superadmin/tiendas/nueva", label: "Nueva tienda", icon: "Package", mobile: true },
        { href: "/superadmin/cuenta", label: "Mi cuenta", icon: "Settings", mobile: true },
      ]}
      brand={{ name: platform.name, subtitle: "Superadmin" }}
      user={{ name: s.name, email: s.email }}
      logoutEndpoint="/api/platform/logout"
      logoutRedirect="/superadmin/login"
    >
      {children}
    </AdminShell>
  )
}
