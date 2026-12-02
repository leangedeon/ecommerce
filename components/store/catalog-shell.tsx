"use client"

import { useEffect, useRef, useState } from "react"
import { Search, SlidersHorizontal, X } from "lucide-react"
import { WhatsappButton } from "@/components/store/ui"
import { cn } from "@/lib/utils"
import { track } from "@/lib/analytics"

type Filters = { brand?: string; stock?: string; q?: string; sort?: string }
const keys: (keyof Filters)[] = ["brand", "stock", "q", "sort"]

/**
 * Filtros del catálogo. Recibe la grilla renderizada por el servidor y la
 * filtra por atributos data-*. El estado vive en la URL, así cada vista se
 * puede compartir o usar como destino de una campaña. En mobile los filtros
 * se abren en una hoja inferior para no empujar los productos hacia abajo.
 */
export function CatalogShell({
  brands,
  total,
  withPrices,
  quoteLabel,
  children,
}: {
  brands: string[]
  total: number
  withPrices: boolean
  quoteLabel: string
  children: React.ReactNode
}) {
  const gridRef = useRef<HTMLDivElement>(null)
  const [filters, setFilters] = useState<Filters>({})
  const [count, setCount] = useState(total)
  const [sheet, setSheet] = useState(false)
  const { brand, stock, q = "", sort = "relevance" } = filters

  const sorts = [
    { id: "relevance", label: "Relevancia" },
    { id: "name", label: "Nombre A-Z" },
    ...(withPrices ? [{ id: "price-asc", label: "Menor precio" }, { id: "price-desc", label: "Mayor precio" }] : []),
  ]

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const initial: Filters = {}
    for (const k of keys) if (params.get(k)) initial[k] = params.get(k)!
    setFilters(initial)
  }, [])

  useEffect(() => {
    const term = (filters.q ?? "").toLowerCase().trim()
    const words = term.split(/\s+/).filter(Boolean)
    const els = [...(gridRef.current?.querySelectorAll<HTMLElement>("[data-catalog-item]") ?? [])]
    const names = [...els].sort((a, b) => a.dataset.name!.localeCompare(b.dataset.name!))
    let visible = 0
    els.forEach((el) => {
      const price = el.dataset.price ? Number(el.dataset.price) : null
      const show =
        (!filters.brand || el.dataset.brand === filters.brand) &&
        (!filters.stock || el.dataset.stock === "in_stock") &&
        (!words.length || words.every((w) => el.dataset.text!.includes(w)))
      el.hidden = !show
      el.style.order =
        filters.sort === "price-asc" ? String(price ?? 1e12) : filters.sort === "price-desc" ? String(price === null ? 1e12 : -price) : filters.sort === "name" ? String(names.indexOf(el)) : el.dataset.index!
      if (show) visible++
    })
    setCount(visible)
  }, [filters])

  useEffect(() => {
    if (q.trim().length >= 3) track("search", { search_term: q.trim(), source: "catalog" })
  }, [q])

  const apply = (next: Filters) => {
    const params = new URLSearchParams()
    for (const k of keys) if (next[k]) params.set(k, next[k]!)
    window.history.replaceState(null, "", `${window.location.pathname}${params.size ? `?${params}` : ""}`)
    setFilters(next)
  }
  const set = (key: keyof Filters, value: string | undefined) => apply({ ...filters, [key]: value || undefined })
  const activeCount = [brand, stock, q].filter(Boolean).length

  const filtersUi = (
    <>
      {brands.length > 1 && (
        <FilterGroup title="Marca">
          {brands.map((b) => (
            <Check key={b} checked={brand === b} onChange={() => set("brand", brand === b ? undefined : b)}>
              {b}
            </Check>
          ))}
        </FilterGroup>
      )}
      <FilterGroup title="Disponibilidad">
        <Check checked={stock === "1"} onChange={() => set("stock", stock ? undefined : "1")}>
          Solo en stock
        </Check>
      </FilterGroup>
      {activeCount > 0 && (
        <button onClick={() => apply({ sort: filters.sort })} className="flex min-h-10 items-center gap-1 text-sm text-muted hover:text-text">
          <X className="h-4 w-4" aria-hidden="true" /> Limpiar filtros ({activeCount})
        </button>
      )}
    </>
  )

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-10">
      <aside className="space-y-6 lg:sticky lg:top-24 lg:space-y-8 lg:self-start">
        <form
          role="search"
          className="relative"
          onSubmit={(e) => {
            e.preventDefault()
            set("q", String(new FormData(e.currentTarget).get("q") ?? ""))
          }}
        >
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            name="q"
            type="search"
            defaultValue={q}
            key={q}
            onBlur={(e) => e.target.value !== q && set("q", e.target.value)}
            placeholder="Buscar por nombre, modelo o código…"
            aria-label="Buscar en el catálogo"
            enterKeyHint="search"
            className="h-12 w-full rounded-brand bg-surface pl-9 pr-3 text-base outline-none ring-1 ring-line focus:ring-2 focus:ring-signal md:h-11 md:text-sm"
          />
        </form>

        <div className="hidden space-y-8 lg:block">{filtersUi}</div>

        <div className="hidden rounded-brand bg-ink p-5 text-on-ink lg:block">
          <p className="font-display text-xl font-bold">¿No encontrás lo que buscás?</p>
          <p className="mt-1 text-sm text-on-ink/70">Escribinos y lo conseguimos por vos.</p>
          <WhatsappButton text="Busco un producto que no está en el catálogo:" className="mt-4 h-10 w-full text-xs">
            {quoteLabel}
          </WhatsappButton>
        </div>
      </aside>

      <section aria-labelledby="catalog-results">
        <h2 id="catalog-results" className="sr-only">
          Resultados
        </h2>
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite">
            {count} {count === 1 ? "resultado" : "resultados"}
            {q && <> para “{q}”</>}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSheet(true)}
              className="flex h-10 items-center gap-1.5 rounded-brand bg-surface px-3 text-sm font-medium ring-1 ring-line lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filtros{activeCount > 0 && ` (${activeCount})`}
            </button>
            <select
              value={sort}
              onChange={(e) => set("sort", e.target.value === "relevance" ? undefined : e.target.value)}
              aria-label="Ordenar"
              className="h-10 rounded-brand bg-surface px-3 text-sm ring-1 ring-line"
            >
              {sorts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div ref={gridRef} className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
          {children}
        </div>

        {count === 0 && (
          <div className="rounded-brand bg-surface p-10 text-center ring-1 ring-line md:p-12">
            <p className="font-display text-2xl font-bold">Sin resultados</p>
            <p className="mt-2 text-sm text-muted">Probá con otros filtros o escribinos y lo buscamos por vos.</p>
          </div>
        )}
      </section>

      {sheet && (
        <div className="fixed inset-0 z-[90] flex items-end bg-ink/60 lg:hidden" onClick={() => setSheet(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filtros"
            className="max-h-[80dvh] w-full animate-rise overflow-y-auto rounded-t-2xl bg-paper p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line" />
            <div className="space-y-6">{filtersUi}</div>
            <button onClick={() => setSheet(false)} className="mt-6 h-12 w-full rounded-brand bg-signal font-semibold text-signal-ink">
              Ver {count} {count === 1 ? "resultado" : "resultados"}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{title}</legend>
      <div className="space-y-1">{children}</div>
    </fieldset>
  )
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className={cn("flex min-h-10 cursor-pointer items-center gap-2.5 rounded-brand px-2 py-1 text-sm hover:bg-surface", checked && "font-semibold")}>
      <input type="checkbox" checked={checked} onChange={onChange} className="h-5 w-5 accent-[var(--signal)]" />
      {children}
    </label>
  )
}
