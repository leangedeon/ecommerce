import { storeFromParams, type HostParams } from "@/lib/page"
import { requireStaff } from "@/lib/auth"
import { db, T } from "@/lib/db"
import { AdminShell, type ShellNavItem } from "@/components/admin/shell"

export const dynamic = "force-dynamic"
export const metadata = { title: "Panel", robots: { index: false, follow: false } }

export default async function PanelLayout({ children, params }: { children: React.ReactNode; params: HostParams }) {
  const store = await storeFromParams(params)
  const session = await requireStaff(store.id)
  const [{ count: newInquiries }, { count: pendingOrders }] = await Promise.all([
    db().from(T.inquiries).select("*", { count: "exact", head: true }).eq("store_id", store.id).eq("status", "new"),
    db().from(T.orders).select("*", { count: "exact", head: true }).eq("store_id", store.id).or("and(status.eq.pending,payment->>status.eq.none),status.eq.paid"),
  ])
  // Pedidos que esperan acción: sin pago online pendientes de confirmar, o ya pagados sin despachar.
  const online = store.salesMode !== "catalog"
  const m = store.modules
  const nav: ShellNavItem[] = [
    { href: "/admin", label: "Inicio", icon: "LayoutDashboard", mobile: true },
    ...(store.selfService ? [{ href: "/admin/mi-tienda", label: "Mi tienda", icon: "Palette" }] : []),
    { href: "/admin/productos", label: "Productos", icon: "Package", mobile: true },
    { href: "/admin/consultas", label: "Consultas", icon: "MessageSquare", badge: newInquiries ?? 0, mobile: true },
    { href: "/admin/pedidos", label: "Pedidos", icon: "ShoppingBag", badge: online ? pendingOrders ?? 0 : 0, mobile: true },
    ...(online ? [{ href: "/admin/ventas", label: "Cobros y envíos", icon: "CreditCard" }] : []),
    { href: "/admin/categorias", label: "Categorías", icon: "FolderTree" },
    ...(m.brands ? [{ href: "/admin/marcas", label: "Marcas", icon: "Tags" }] : []),
    ...(m.accounts ? [{ href: "/admin/clientes", label: "Clientes", icon: "Users" }] : []),
    ...(m.faq ? [{ href: "/admin/preguntas", label: "Preguntas frecuentes", icon: "HelpCircle" }] : []),
    ...(m.guides ? [{ href: "/admin/guias", label: "Guías", icon: "BookOpen" }] : []),
    ...(store.push ? [{ href: "/admin/notificaciones", label: "Notificaciones", icon: "Bell" }] : []),
    { href: "/admin/cuenta", label: "Mi cuenta", icon: "Settings" },
  ]
  return (
    <AdminShell
      nav={nav}
      brand={{ name: store.name, subtitle: session.role === "superadmin" ? "Superadmin en esta tienda" : "Panel de la tienda", color: store.branding.colors.dark }}
      user={{ name: session.name, email: session.email }}
      siteUrl="/"
      logoutEndpoint="/api/staff/logout"
      logoutRedirect="/admin/login"
    >
      {children}
    </AdminShell>
  )
}
