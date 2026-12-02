"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, Menu, X } from "lucide-react"
import { Logo } from "@/components/landing/logo"
import { cn } from "@/lib/utils"

const links = [
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/#funciones", label: "Funciones" },
  { href: "/#ejemplos", label: "Ejemplos" },
  { href: "/#precios", label: "Precios" },
  { href: "/#preguntas", label: "Preguntas" },
]

export function LandingHeader({ minimal }: { minimal?: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
  }, [open])

  return (
    <header className={cn("sticky top-0 z-50 transition-[background,box-shadow] duration-300", scrolled || open ? "bg-[var(--lp-paper)]/90 shadow-[0_1px_0_var(--lp-line)] backdrop-blur-md" : "bg-transparent")}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-5 sm:gap-6 md:h-18 md:px-8">
        <Link href="/" aria-label="Inicio" className="flex shrink-0">
          <Logo />
        </Link>
        {!minimal && (
          <nav aria-label="Principal" className="hidden flex-1 items-center justify-center gap-1 lg:flex">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] font-medium text-[var(--lp-ink-2)] transition-colors hover:bg-[var(--lp-paper-2)]">
                {l.label}
              </a>
            ))}
          </nav>
        )}
        <div className="ml-auto flex items-center gap-2">
          <Link href="/ingresar" className="hidden h-11 items-center rounded-full px-4 text-[15px] font-semibold hover:bg-[var(--lp-paper-2)] sm:inline-flex">
            Ingresar
          </Link>
          {!minimal && <Link href="/registro" className="group inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--lp-ink)] px-3.5 text-[15px] max-[359px]:hidden sm:px-5 font-semibold text-white transition-transform hover:-translate-y-px active:translate-y-0">
            <span className="sm:hidden">Empezar</span>
            <span className="hidden sm:inline">Crear mi tienda</span>
            <ArrowRight className="hidden h-4 w-4 transition-transform sm:block group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>}
          {!minimal && (
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? "Cerrar menú" : "Abrir menú"} className="grid h-11 w-11 place-items-center rounded-full hover:bg-[var(--lp-paper-2)] lg:hidden">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>
      {open && (
        <nav aria-label="Menú" className="h-[calc(100dvh-4rem)] border-t border-[var(--lp-line)] bg-[var(--lp-paper)] px-5 pb-10 pt-4 lg:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex h-14 items-center border-b border-[var(--lp-line)] text-2xl font-semibold">
              {l.label}
            </a>
          ))}
          <Link href="/ingresar" className="flex h-14 items-center text-2xl font-semibold text-[var(--lp-muted)]">Ingresar</Link>
        </nav>
      )}
    </header>
  )
}
