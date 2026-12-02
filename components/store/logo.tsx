import Image from "next/image"
import type { Store } from "@/lib/types"
import { cn } from "@/lib/utils"

/**
 * Logo de la tienda. Con imagen cargada desde el superadmin usa esa (la versión
 * para fondo oscuro si existe); si no, arma un logotipo con la inicial y el nombre.
 */
export function Logo({ store, tone = "onDark", priority, className }: { store: Store; tone?: "onDark" | "onLight"; priority?: boolean; className?: string }) {
  const b = store.branding
  const src = tone === "onDark" ? b.logoDarkUrl || b.logoUrl : b.logoUrl || b.logoDarkUrl
  if (src) {
    const h = Math.min(Math.max(b.logoHeight || 40, 24), 64)
    const w = Math.round(((b.logoWidth || 160) / (b.logoHeight || 40)) * h)
    return (
      <Image
        src={src}
        alt={store.name}
        width={w}
        height={h}
        priority={priority}
        sizes={`${w}px`}
        className={cn("h-auto max-h-10 w-auto object-contain md:max-h-12", className)}
        style={{ maxWidth: Math.min(w, 220) }}
      />
    )
  }
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <LogoMark name={store.name} />
      <span className={cn("truncate whitespace-nowrap font-display text-lg font-bold leading-none tracking-wide sm:text-2xl", tone === "onDark" ? "text-on-ink" : "text-text")}>{store.name}</span>
    </span>
  )
}

export function LogoMark({ name, className = "h-8 w-8 text-lg" }: { name: string; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid shrink-0 place-items-center rounded-brand bg-signal font-display font-bold text-signal-ink", className)}>
      {name.trim()[0]?.toUpperCase()}
    </span>
  )
}
