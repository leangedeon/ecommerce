import Image from "next/image"
import { BadgeCheck, MessageCircle, Search, Star } from "lucide-react"

/**
 * Composición del hero: una tienda real (demo) en un navegador, con lo que le
 * pasa a una tienda que vende: una consulta por WhatsApp, un pago aprobado y
 * un resultado en Google.
 */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[680px] lg:max-w-none">
      <div className="absolute -inset-x-6 -inset-y-8 -z-10 rounded-[2.5rem] bg-[radial-gradient(60%_60%_at_60%_40%,var(--lp-accent-soft),transparent_70%)]" aria-hidden="true" />
      <div className="lp-pop overflow-hidden rounded-2xl bg-white shadow-[0_40px_80px_-30px_rgb(20_18_14/0.45),0_0_0_1px_rgb(20_18_14/0.08)]" style={{ animationDelay: "0.15s" }}>
        <div className="flex h-9 items-center gap-2 border-b border-black/5 bg-[#f3f1ec] px-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </span>
          <span className="mx-auto flex h-6 w-full max-w-xs items-center justify-center rounded-md bg-white text-[11px] text-[var(--lp-muted)] ring-1 ring-black/5">lumbrecasa.com.ar</span>
        </div>
        <Image src="/landing/lumbre-desktop.webp" alt="Tienda online de muebles Lumbre Casa hecha con la plataforma" width={1200} height={617} priority sizes="(min-width: 1024px) 640px, 100vw" className="block h-auto w-full" />
      </div>

      {/* WhatsApp */}
      <div className="lp-pop absolute -bottom-14 -left-2 w-[min(250px,68%)] sm:-left-10 sm:bottom-auto sm:top-[38%] sm:w-[min(270px,62%)]" style={{ animationDelay: "0.55s" }}>
        <div className="lp-float rounded-2xl bg-white p-3.5 shadow-[0_20px_40px_-18px_rgb(20_18_14/0.4)] ring-1 ring-black/5" style={{ animationDelay: "-2s" }}>
          <p className="flex items-center gap-2 text-xs font-semibold text-[#0e7a3e]">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--lp-wa)] text-white"><MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /></span>
            Nueva consulta · WhatsApp
          </p>
          <p className="mt-2 rounded-xl rounded-tl-sm bg-[#e7fbe9] px-3 py-2 text-[13px] leading-snug text-[var(--lp-ink)]">¡Hola! Vi el <b>sofá Paloma</b> en la web, ¿lo hacen de 200 cm? 🛋️</p>
        </div>
      </div>

      {/* Mercado Pago */}
      <div className="lp-pop absolute -right-2 -top-10 w-[min(220px,56%)] sm:-right-8 sm:-top-6 sm:w-[min(250px,58%)]" style={{ animationDelay: "0.85s" }}>
        <div className="lp-float rounded-2xl bg-white p-3.5 shadow-[0_20px_40px_-18px_rgb(20_18_14/0.4)] ring-1 ring-black/5">
          <p className="flex items-center gap-2 text-xs font-semibold text-[var(--lp-mp)]">
            <BadgeCheck className="h-5 w-5" aria-hidden="true" /> Pago aprobado
          </p>
          <p className="mt-1.5 text-xl font-bold tabular-nums tracking-tight sm:text-2xl">$ 1.890.000</p>
          <p className="text-xs text-[var(--lp-muted)]">Pedido #1042 · 6 cuotas sin interés</p>
        </div>
      </div>

      {/* Google */}
      <div className="lp-pop absolute -bottom-8 right-4 hidden w-[min(300px,72%)] sm:right-10 sm:block" style={{ animationDelay: "1.15s" }}>
        <div className="lp-float rounded-2xl bg-white p-3.5 shadow-[0_20px_40px_-18px_rgb(20_18_14/0.4)] ring-1 ring-black/5" style={{ animationDelay: "-4s" }}>
          <p className="flex items-center gap-1.5 text-[11px] text-[var(--lp-muted)]">
            <Search className="h-3.5 w-3.5" aria-hidden="true" /> sofá tres cuerpos madera maciza
          </p>
          <p className="mt-1.5 text-[11px] text-[#1f6f3d]">lumbrecasa.com.ar › living</p>
          <p className="text-[15px] font-semibold leading-tight text-[#1a0dab]">Sofá tres cuerpos Paloma · Paraíso macizo</p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[var(--lp-muted)]">
            <span className="flex text-[#f5a623]" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}</span>
            En stock · $ 1.890.000
          </p>
        </div>
      </div>
    </div>
  )
}
