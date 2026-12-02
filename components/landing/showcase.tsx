"use client"

import Image from "next/image"
import { useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"

export type ShowcaseItem = { id: string; name: string; rubro: string; plan: string; img: string; domain: string; url: string; points: string[]; color: string }

/** Tiendas de ejemplo hechas con la plataforma, una por plan. */
export function Showcase({ items }: { items: ShowcaseItem[] }) {
  const [active, setActive] = useState(items[0].id)
  const item = items.find((i) => i.id === active) ?? items[0]
  return (
    <div className="grid gap-8 lg:grid-cols-[340px_1fr] lg:gap-12">
      <div role="tablist" aria-label="Tiendas de ejemplo" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-col lg:overflow-visible">
        {items.map((i) => (
          <button
            key={i.id}
            role="tab"
            type="button"
            aria-selected={i.id === active}
            aria-controls="showcase-panel"
            onClick={() => setActive(i.id)}
            className={cn(
              "group shrink-0 rounded-2xl p-4 text-left transition-all lg:p-5",
              i.id === active ? "bg-white shadow-[0_18px_40px_-24px_rgb(20_18_14/0.5)] ring-1 ring-black/5" : "hover:bg-white/60",
            )}
          >
            <span className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl text-lg font-bold text-white" style={{ background: i.color }}>{i.name[0]}</span>
              <span>
                <span className="block font-semibold">{i.name}</span>
                <span className="block text-sm text-[var(--lp-muted)]">{i.rubro} · Plan {i.plan}</span>
              </span>
            </span>
            {i.id === active && (
              <ul className="mt-4 hidden space-y-1.5 text-[15px] text-[var(--lp-ink-2)] lg:block">
                {i.points.map((p) => (
                  <li key={p} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: i.color }} />{p}</li>
                ))}
              </ul>
            )}
          </button>
        ))}
      </div>
      <div id="showcase-panel" role="tabpanel" className="min-w-0">
        <div key={item.id} className="lp-pop overflow-hidden rounded-2xl bg-white shadow-[0_40px_80px_-40px_rgb(20_18_14/0.55),0_0_0_1px_rgb(20_18_14/0.08)]">
          <div className="flex h-10 items-center gap-2 border-b border-black/5 bg-[#f3f1ec] px-4">
            <span className="flex gap-1.5" aria-hidden="true">
              <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </span>
            <span className="mx-auto flex h-6 w-full max-w-sm items-center justify-center rounded-md bg-white text-xs text-[var(--lp-muted)] ring-1 ring-black/5">{item.domain}</span>
          </div>
          <Image src={item.img} alt={`Portada de ${item.name}, tienda de ${item.rubro.toLowerCase()}`} width={1200} height={617} sizes="(min-width: 1024px) 800px, 100vw" className="block h-auto w-full" />
        </div>
        <ul className="mt-5 space-y-1.5 text-[15px] text-[var(--lp-ink-2)] lg:hidden">
          {item.points.map((p) => (
            <li key={p} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: item.color }} />{p}</li>
          ))}
        </ul>
        <a href={item.url} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-1 font-semibold underline decoration-[var(--lp-accent)] decoration-2 underline-offset-4 hover:decoration-4">
          Recorrer {item.name} en vivo <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}
