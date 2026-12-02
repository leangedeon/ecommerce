"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowRight, Package, Search } from "lucide-react"
import { useCatalogIndex } from "@/components/store/client-catalog"
import { track } from "@/lib/analytics"

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

/** Buscador global (⌘K): productos por nombre, modelo, código o marca. */
export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("")
  const items = useCatalogIndex()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => inputRef.current?.focus(), 10)
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      clearTimeout(t)
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open, onClose])

  useEffect(() => {
    if (q.trim().length < 3) return
    const t = setTimeout(() => track("search", { search_term: q.trim(), source: "global" }), 1200)
    return () => clearTimeout(t)
  }, [q])

  const results = useMemo(() => {
    const all = items ?? []
    const words = norm(q.trim()).split(/\s+/).filter(Boolean)
    if (!words.length) return all.slice(0, 6)
    return all.filter((p) => words.every((w) => norm([p.name, p.model, p.sku, p.brand, p.type, p.category].join(" ")).includes(w))).slice(0, 8)
  }, [q, items])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center bg-ink/70 p-3 pt-[8vh] backdrop-blur-sm md:p-4 md:pt-[10vh]" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Buscar" className="w-full max-w-2xl animate-rise overflow-hidden rounded-brand bg-surface text-text shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <form
          className="flex items-center gap-3 border-b border-line px-4"
          onSubmit={(e) => {
            e.preventDefault()
            window.location.href = `/productos?q=${encodeURIComponent(q)}`
          }}
        >
          <Search className="h-5 w-5 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscá por producto, modelo o código…"
            aria-label="Buscar en el catálogo"
            enterKeyHint="search"
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
          />
          <button type="button" onClick={onClose} className="rounded border border-line px-2 py-1 text-xs text-muted">
            Cerrar
          </button>
        </form>

        <div className="max-h-[65dvh] overflow-y-auto p-2">
          {!items && <div className="px-4 py-10 text-center text-sm text-muted">Cargando catálogo…</div>}
          {items && results.length > 0 && (
            <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{q ? "Resultados" : "Sugeridos"}</div>
          )}
          {results.map((p) => (
            <Link key={p.slug} href={`/productos/${p.slug}`} onClick={onClose} className="group flex items-center gap-3 rounded-brand px-3 py-2.5 hover:bg-paper">
              <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-brand bg-paper text-muted">
                {p.image ? <Image src={p.image} alt="" fill sizes="44px" className="object-cover" /> : <Package className="h-4 w-4" aria-hidden="true" />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{p.name}</span>
                <span className="truncate text-sm text-muted">{[p.brand, p.category, p.sku].filter(Boolean).join(" · ")}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
            </Link>
          ))}
          {items && q && results.length === 0 && <div className="px-4 py-10 text-center text-sm text-muted">No encontramos “{q}”. Escribinos por WhatsApp y lo buscamos por vos.</div>}
        </div>
      </div>
    </div>
  )
}
