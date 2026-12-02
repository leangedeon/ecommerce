"use client"

import Link from "next/link"
import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { Clock, Menu, Phone, Search, Truck, User, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useStore } from "@/components/store/store-context"
import { CartButton } from "@/components/store/cart/cart-button"

// El buscador trae el catálogo: se descarga recién cuando se abre.
const SearchDialog = dynamic(() => import("@/components/store/search-dialog").then((m) => m.SearchDialog), { ssr: false })

export type NavItem = { name: string; href: string }

/** El logo llega renderizado desde el servidor (puede ser next/image con prioridad). */
export function Header({ nav, logo }: { nav: NavItem[]; logo: React.ReactNode }) {
  const store = useStore()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const { contact, content, modules } = store

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!modules.search) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setSearchOpen((v) => !v)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [modules.search])

  useEffect(() => setOpen(false), [pathname])

  // Con el menú abierto en mobile, el fondo no scrollea.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  const topbar = content.topbar.filter(Boolean)

  return (
    <>
      {(topbar.length > 0 || contact.phoneDisplay) && (
        <div className="hidden bg-signal text-signal-ink md:block">
          <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-6 text-xs font-medium">
            <div className="flex items-center gap-6">
              {topbar.map((t, i) => (
                <span key={t} className="flex items-center gap-1.5">
                  {i === 0 ? <Truck className="h-3.5 w-3.5" aria-hidden="true" /> : <Clock className="h-3.5 w-3.5" aria-hidden="true" />} {t}
                </span>
              ))}
            </div>
            {contact.phoneDisplay && (
              <a href={`tel:${contact.phone}`} className="flex items-center gap-1.5 hover:underline">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" /> {contact.phoneDisplay}
              </a>
            )}
          </div>
        </div>
      )}

      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-colors duration-300",
          scrolled ? "border-on-ink/10 bg-ink/95 backdrop-blur" : "border-transparent bg-ink",
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
          <Link href="/" className="flex min-w-0 shrink items-center">
            {logo}
            <span className="sr-only"> — inicio</span>
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-1 xl:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={cn(
                  "rounded-brand px-3 py-2 text-sm font-medium text-on-ink/80 transition-colors hover:bg-on-ink/5 hover:text-on-ink",
                  pathname === item.href && "text-signal",
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {modules.search && (
              <button
                onClick={() => setSearchOpen(true)}
                className="flex h-10 items-center gap-2 rounded-brand border border-on-ink/15 px-3 text-sm text-on-ink/70 transition-colors hover:border-on-ink/30 hover:text-on-ink"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only lg:not-sr-only">Buscar</span>
                <span className="sr-only"> en el catálogo</span>
                <kbd aria-hidden="true" className="hidden rounded bg-on-ink/10 px-1.5 py-0.5 font-mono text-[10px] lg:inline">⌘K</kbd>
              </button>
            )}
            {modules.accounts && (
              <Link href="/cuenta" aria-label="Mi cuenta" className="grid h-10 w-10 place-items-center rounded-brand text-on-ink/80 hover:bg-on-ink/5 hover:text-on-ink">
                <User className="h-5 w-5" aria-hidden="true" />
              </Link>
            )}
            <CartButton />
            <Link
              href="/contacto"
              className="hidden h-10 items-center rounded-brand bg-signal px-4 text-sm font-semibold text-signal-ink transition-transform hover:-translate-y-px active:translate-y-0 sm:flex"
            >
              {content.quoteLabel}
            </Link>
            <button
              className="grid h-10 w-10 place-items-center text-on-ink xl:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {open && (
          <nav id="mobile-menu" aria-label="Navegación móvil" className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-on-ink/10 bg-ink xl:hidden">
            <div className="mx-auto flex max-w-7xl flex-col px-4 py-3">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="border-b border-on-ink/5 py-3.5 text-base text-on-ink/90">
                  {item.name}
                </Link>
              ))}
              <Link href="/contacto" className="mt-4 rounded-brand bg-signal py-3.5 text-center font-semibold text-signal-ink">
                {content.quoteLabel}
              </Link>
              {contact.phoneDisplay && (
                <a href={`tel:${contact.phone}`} className="mt-3 flex items-center justify-center gap-2 py-3 text-sm text-on-ink/70">
                  <Phone className="h-4 w-4" aria-hidden="true" /> {contact.phoneDisplay}
                </a>
              )}
            </div>
          </nav>
        )}
      </header>

      {searchOpen && <SearchDialog open onClose={closeSearch} />}
    </>
  )
}
