import { platform } from "@/lib/platform"
import { cn } from "@/lib/utils"

/** Marca de la plataforma: dos tiendas con toldo, una detrás de la otra. Mismo dibujo que public/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("h-8 w-8", className)}>
      <rect width="64" height="64" rx="16" fill="currentColor" />
      <g transform="translate(11 -3) scale(.84)">
        <path d="M18 34v14h28V34" fill="none" stroke="var(--lp-paper, #f5f2ec)" strokeOpacity=".55" strokeWidth="4" strokeLinejoin="round" />
        <path d="M14 22h36l-3 9a5 5 0 0 1-9.5 0 5 5 0 0 1-9 0 5 5 0 0 1-9.5 0z" fill="#ffb199" />
      </g>
      <g transform="translate(-1 10) scale(.84)">
        <path d="M14 22h36l-3 9a5 5 0 0 1-9.5 0 5 5 0 0 1-9 0 5 5 0 0 1-9.5 0zM18 34v14h28V34z" fill="currentColor" stroke="currentColor" strokeWidth="9" strokeLinejoin="round" />
        <path d="M18 34v14h28V34" fill="none" stroke="var(--lp-paper, #f5f2ec)" strokeWidth="4" strokeLinejoin="round" />
        <path d="M14 22h36l-3 9a5 5 0 0 1-9.5 0 5 5 0 0 1-9 0 5 5 0 0 1-9.5 0z" fill="#ff5b2e" />
        <path d="M28 48v-8h8v8" fill="var(--lp-paper, #f5f2ec)" />
      </g>
    </svg>
  )
}

export function Logo({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-xl font-extrabold tracking-tight", className)}>
      <LogoMark className={dark ? "text-white [--lp-paper:#14120e]" : "text-[var(--lp-ink)]"} />
      {platform.name}
    </span>
  )
}
