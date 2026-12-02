import Link from "next/link"
import { ChevronRight } from "lucide-react"
import type React from "react"
import type { Store } from "@/lib/types"
import { breadcrumbJsonLd } from "@/lib/seo"
import { JsonLd } from "@/components/store/json-ld"

export function PageHero({
  store,
  path,
  crumbs,
  title,
  lead,
  children,
}: {
  store: Store
  path: string
  crumbs: { name: string; href?: string }[]
  title: React.ReactNode
  lead?: string
  children?: React.ReactNode
}) {
  return (
    <section className="relative overflow-hidden bg-ink blueprint-grid text-on-ink">
      <JsonLd data={breadcrumbJsonLd(store, crumbs, path)} />
      <div className="fx-glow absolute inset-0 bg-[radial-gradient(ellipse_at_85%_20%,color-mix(in_oklab,var(--signal)_16%,transparent),transparent_55%)]" />
      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-6 md:px-6 md:pb-20 md:pt-10">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="mt-5 max-w-4xl font-display text-4xl font-bold leading-[0.92] sm:text-5xl md:mt-6 md:text-7xl">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-base text-on-ink/65 md:mt-5 md:text-lg">{lead}</p>}
        {children}
      </div>
    </section>
  )
}

export function Breadcrumbs({ crumbs }: { crumbs: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Migas de pan" className="flex flex-wrap items-center gap-1 text-xs text-on-ink/50">
      <Link href="/" className="flex min-h-6 items-center hover:text-on-ink">Inicio</Link>
      {crumbs.map((c) => (
        <span key={c.name} className="flex items-center gap-1">
          <ChevronRight className="h-3 w-3" aria-hidden="true" />
          {c.href ? <Link href={c.href} className="flex min-h-6 items-center hover:text-on-ink">{c.name}</Link> : <span className="text-on-ink/80">{c.name}</span>}
        </span>
      ))}
    </nav>
  )
}
