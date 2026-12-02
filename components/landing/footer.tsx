import Link from "next/link"
import { Logo } from "@/components/landing/logo"
import { platform } from "@/lib/platform"

export function LandingFooter() {
  return (
    <footer className="border-t border-[var(--lp-line)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-8">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-[var(--lp-muted)]">{platform.tagline}. Tu catálogo, tu marca y tus cobros en un solo lugar.</p>
        </div>
        <nav aria-label="Producto" className="grid content-start gap-2.5 text-[15px]">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)]">Producto</p>
          <a href="/#funciones" className="hover:underline">Funciones</a>
          <a href="/#ejemplos" className="hover:underline">Ejemplos</a>
          <a href="/#precios" className="hover:underline">Precios</a>
          <a href="/#preguntas" className="hover:underline">Preguntas frecuentes</a>
        </nav>
        <nav aria-label="Cuenta" className="grid content-start gap-2.5 text-[15px]">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)]">Cuenta</p>
          <Link href="/registro" className="hover:underline">Crear mi tienda</Link>
          <Link href="/ingresar" className="hover:underline">Ingresar</Link>
          {platform.whatsapp && <a href={`https://wa.me/${platform.whatsapp}`} target="_blank" rel="noopener" className="hover:underline">Hablar por WhatsApp</a>}
          {platform.email && <a href={`mailto:${platform.email}`} className="hover:underline">{platform.email}</a>}
        </nav>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 border-t border-[var(--lp-line)] px-5 py-6 text-sm text-[var(--lp-muted)] md:px-8">
        <p>© {new Date().getFullYear()} {platform.name}. Hecho en Argentina.</p>
        <p>Los pagos del plan se procesan con Mercado Pago.</p>
      </div>
    </footer>
  )
}
