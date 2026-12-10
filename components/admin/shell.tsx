"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import {
  BarChart3, Bell, BookOpen, CreditCard, ExternalLink, FolderTree, HelpCircle, LayoutDashboard, LogOut, Menu, MessageSquare, Package, Palette, Settings, ShoppingBag, Store, Tags, Users, X,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

const icons: Record<string, LucideIcon> = { BarChart3, Bell, BookOpen, CreditCard, FolderTree, HelpCircle, LayoutDashboard, MessageSquare, Package, Palette, Settings, ShoppingBag, Store, Tags, Users }

export type ShellNavItem = { href: string; label: string; icon: string; badge?: number; mobile?: boolean }

/**
 * Estructura de los paneles. Desktop: barra lateral. Mobile: barra superior,
 * navegación inferior con las 4 secciones principales (al alcance del pulgar)
 * y el resto en un menú.
 */
export function AdminShell({
  nav,
  brand,
  user,
  siteUrl,
  logoutEndpoint,
  logoutRedirect,
  children,
}: {
  nav: ShellNavItem[]
  brand: { name: string; subtitle: string; color?: string }
  user: { name: string; email: string }
  siteUrl?: string
  logoutEndpoint: string
  logoutRedirect: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [pathname])
  const root = nav[0]?.href
  const active = (href: string) => (href === root ? pathname === href : pathname === href || pathname.startsWith(`${href}/`))
  const mobileItems = nav.filter((n) => n.mobile).slice(0, 4)

  const logout = async () => {
    await fetch(logoutEndpoint, { method: "POST" })
    window.location.href = logoutRedirect
  }

  const links = (
    <nav className="space-y-0.5">
      {nav.map((n) => {
        const I = icons[n.icon] ?? LayoutDashboard
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active(n.href) ? "page" : undefined}
            className={cn("flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium", active(n.href) ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900")}
          >
            <I className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">{n.label}</span>
            {!!n.badge && <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", active(n.href) ? "bg-white text-zinc-900" : "bg-red-600 text-white")}>{n.badge}</span>}
          </Link>
        )
      })}
    </nav>
  )

  const footer = (
    <div className="space-y-1 border-t border-zinc-200 pt-3">
      {siteUrl && (
        <a href={siteUrl} target="_blank" rel="noopener" className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-zinc-600 hover:bg-zinc-100">
          <ExternalLink className="h-4 w-4" aria-hidden="true" /> Ver sitio
        </a>
      )}
      <div className="px-3 py-2">
        <p className="truncate text-sm font-medium text-zinc-900">{user.name || user.email}</p>
        <p className="truncate text-xs text-zinc-500">{user.email}</p>
      </div>
      <button onClick={logout} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm text-zinc-600 hover:bg-zinc-100">
        <LogOut className="h-4 w-4" aria-hidden="true" /> Cerrar sesión
      </button>
    </div>
  )

  const brandBlock = (
    <div className="flex items-center gap-3 px-1">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-bold text-white" style={{ background: brand.color ?? "#18181b" }}>
        {brand.name[0]}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-bold text-zinc-900">{brand.name}</span>
        <span className="block truncate text-xs text-zinc-500">{brand.subtitle}</span>
      </span>
    </div>
  )

  return (
    <div className="min-h-dvh bg-zinc-100 font-sans text-zinc-900 antialiased">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col gap-6 overflow-y-auto border-r border-zinc-200 bg-white p-4 lg:flex">
        {brandBlock}
        <div className="flex-1">{links}</div>
        {footer}
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur lg:hidden">
        {brandBlock}
        <button onClick={() => setOpen(true)} aria-label="Abrir menú" className="grid h-11 w-11 place-items-center rounded-lg hover:bg-zinc-100">
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 bg-zinc-900/50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-y-0 right-0 flex w-[85%] max-w-xs flex-col gap-4 overflow-y-auto bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end">
              <button onClick={() => setOpen(false)} aria-label="Cerrar menú" className="grid h-11 w-11 place-items-center rounded-lg hover:bg-zinc-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1">{links}</div>
            {footer}
          </div>
        </div>
      )}

      <main className="min-w-0 overflow-x-clip px-4 pb-28 pt-5 lg:ml-64 lg:px-8 lg:pb-12 lg:pt-8">
        <div className="mx-auto min-w-0 max-w-6xl">{children}</div>
      </main>

      {mobileItems.length > 0 && (
        <nav aria-label="Secciones" className="fixed inset-x-0 bottom-0 z-30 grid border-t border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" style={{ gridTemplateColumns: `repeat(${mobileItems.length + 1}, minmax(0,1fr))` }}>
          {mobileItems.map((n) => {
            const I = icons[n.icon] ?? LayoutDashboard
            return (
              <Link key={n.href} href={n.href} className={cn("relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium", active(n.href) ? "text-zinc-900" : "text-zinc-500")}>
                <I className="h-5 w-5" aria-hidden="true" />
                {n.label}
                {!!n.badge && <span className="absolute right-[calc(50%-1.2rem)] top-2 h-2 w-2 rounded-full bg-red-600" />}
              </Link>
            )
          })}
          <button onClick={() => setOpen(true)} className="flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium text-zinc-500">
            <Menu className="h-5 w-5" aria-hidden="true" /> Más
          </button>
        </nav>
      )}
    </div>
  )
}
