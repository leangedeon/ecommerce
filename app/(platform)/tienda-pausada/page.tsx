import type { Metadata } from "next"
import Link from "next/link"
import { platform } from "@/lib/platform"
import { landingFonts } from "@/lib/landing-fonts"
import { Logo } from "@/components/landing/logo"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: { absolute: "Tienda no disponible" }, robots: { index: false, follow: false }, icons: { icon: "/icon.svg" } }

/** A donde va una tienda con el plan impago (sitio y panel). */
export default function PausedStore() {
  return (
    <div className={cn("lp grid min-h-dvh place-items-center px-5 py-12 text-center", landingFonts)}>
      <main className="max-w-md">
        <p className="text-6xl" aria-hidden="true">🪟</p>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight">Esta tienda está cerrada por un ratito</h1>
        <p className="mt-3 text-lg text-[var(--lp-ink-2)]">Volvé a visitarla en unos días. Mientras tanto, podés contactar al negocio por sus redes.</p>
        <div className="mt-10 rounded-2xl bg-white p-5 text-left ring-1 ring-[var(--lp-line)]">
          <p className="font-semibold">¿Es tu tienda?</p>
          <p className="mt-1 text-[15px] text-[var(--lp-muted)]">Está pausada porque no se acreditó el pago del plan. No se borró nada: regularizalo y vuelve a estar online al instante.</p>
          <Link href="/cuenta" className="mt-4 inline-flex h-11 items-center rounded-full bg-[var(--lp-ink)] px-5 font-semibold text-white">Reactivar mi tienda</Link>
        </div>
        <Link href="/" aria-label={platform.name} className="mx-auto mt-12 flex w-fit opacity-70 hover:opacity-100"><Logo /></Link>
      </main>
    </div>
  )
}
