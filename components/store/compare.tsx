"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { GitCompareArrows, X } from "lucide-react"

/**
 * Comparador de equipos: hasta 3 productos, guardados en localStorage para que
 * la selección sobreviva a la navegación. Se guarda el nombre junto al slug
 * para no tener que cargar el catálogo entero en el navegador.
 */
type Item = { slug: string; name: string }

const KEY = "compare-v2"
const MAX = 3
const listeners = new Set<() => void>()
let cache: Item[] | null = null

function read(): Item[] {
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]")
  } catch {
    cache = []
  }
  return cache!
}

function write(next: Item[]) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  listeners.forEach((l) => l())
}

const EMPTY: Item[] = []

export function useCompare() {
  const list = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    read,
    () => EMPTY,
  )
  return {
    list,
    has: (slug: string) => list.some((i) => i.slug === slug),
    toggle: (item: Item) =>
      write(list.some((i) => i.slug === item.slug) ? list.filter((i) => i.slug !== item.slug) : [...list, item].slice(-MAX)),
    clear: () => write([]),
  }
}

export function CompareToggle({ slug, name }: Item) {
  const { has, toggle } = useCompare()
  const active = has(slug)
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-muted hover:text-text">
      <input type="checkbox" checked={active} onChange={() => toggle({ slug, name })} className="h-5 w-5 accent-[var(--signal)]" />
      Comparar
    </label>
  )
}

export function CompareBar() {
  const { list, toggle, clear } = useCompare()
  if (list.length === 0) return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] animate-rise border-t border-on-ink/10 bg-ink text-on-ink">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 pr-24 md:px-6">
        <GitCompareArrows className="h-5 w-5 text-signal" />
        <div className="flex flex-1 flex-wrap gap-2">
          {list.map((item) => (
            <span key={item.slug} className="flex items-center gap-1 rounded bg-on-ink/10 py-1 pl-3 pr-1 text-sm">
              {item.name}
              <button onClick={() => toggle(item)} aria-label={`Quitar ${item.name}`} className="rounded p-1 hover:bg-on-ink/10">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
        <button onClick={clear} className="text-sm text-on-ink/60 hover:text-on-ink">
          Limpiar
        </button>
        <Link
          href={`/comparar?items=${list.map((i) => i.slug).join(",")}`}
          className={`rounded-brand bg-signal px-4 py-2 text-sm font-semibold text-signal-ink ${list.length < 2 ? "pointer-events-none opacity-40" : ""}`}
        >
          Comparar ({list.length})
        </Link>
      </div>
    </div>
  )
}
