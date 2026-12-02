"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState, useTransition } from "react"
import { Copy, Eye, EyeOff, Package, Search } from "lucide-react"
import type { Category, Product } from "@/lib/types"
import { duplicateProduct, quickUpdateProduct, setProductActive } from "@/lib/actions/store-admin"
import { formatPrice, stockLabels } from "@/lib/utils"
import { Badge, EmptyState, LinkButton } from "@/components/admin/ui"

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

export function ProductList({ products, categories, initialFilter }: { products: Product[]; categories: Category[]; initialFilter?: string }) {
  const router = useRouter()
  const [q, setQ] = useState("")
  const [cat, setCat] = useState("")
  const [filter, setFilter] = useState(initialFilter ?? "")
  const [pending, start] = useTransition()

  const list = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean)
    return products.filter(
      (p) =>
        (!cat || p.categoryId === cat) &&
        (filter !== "sin-foto" || !p.images.length) &&
        (filter !== "ocultos" || !p.active) &&
        (filter !== "sin-stock" || p.stockStatus === "out_of_stock") &&
        words.every((w) => norm([p.name, p.sku, p.model, p.brand?.name].join(" ")).includes(w)),
    )
  }, [products, q, cat, filter])

  const act = (fn: () => Promise<unknown>) => start(async () => {
    await fn()
    router.refresh()
  })

  if (!products.length) return <EmptyState title="Todavía no hay productos" text="Cargá el primero: nombre, fotos y precio alcanzan para publicarlo." action={<LinkButton href="/admin/productos/nuevo">Nuevo producto</LinkButton>} />

  return (
    <div className={pending ? "opacity-70" : ""}>
      <div className="mb-4 flex flex-col gap-2 md:flex-row">
        <label className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, código o marca" aria-label="Buscar productos" className="h-11 w-full rounded-lg bg-white pl-9 pr-3 text-base ring-1 ring-zinc-300 md:text-sm" />
        </label>
        <div className="grid grid-cols-2 gap-2 md:flex">
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoría" className="h-11 rounded-lg bg-white px-3 text-base ring-1 ring-zinc-300 md:text-sm">
            <option value="">Todas las categorías</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtro" className="h-11 rounded-lg bg-white px-3 text-base ring-1 ring-zinc-300 md:text-sm">
            <option value="">Todos</option>
            <option value="sin-foto">Sin foto</option>
            <option value="sin-stock">Sin stock</option>
            <option value="ocultos">Ocultos</option>
          </select>
        </div>
      </div>
      <p className="mb-2 text-sm text-zinc-500">{list.length} de {products.length} productos</p>

      <ul className="divide-y divide-zinc-100 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-zinc-200">
        {list.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-3 md:gap-4 md:px-4">
            <Link href={`/admin/productos/${p.id}`} className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-zinc-100 text-zinc-400">
              {p.images[0] ? <Image src={p.images[0].src} alt="" fill sizes="56px" className="object-cover" /> : <Package className="h-5 w-5" />}
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/admin/productos/${p.id}`} className="block truncate font-semibold hover:underline">{p.name}</Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
                {!p.active && <Badge tone="amber">Oculto</Badge>}
                {p.featured && <Badge tone="blue">Destacado</Badge>}
                <span className="truncate">{[p.sku, p.brand?.name, categories.find((c) => c.id === p.categoryId)?.name].filter(Boolean).join(" · ")}</span>
              </div>
            </div>
            <div className="hidden w-36 shrink-0 md:block">
              <PriceEdit product={p} onSave={(price) => act(() => quickUpdateProduct(p.id, { price }))} />
            </div>
            <select
              value={p.stockStatus}
              onChange={(e) => act(() => quickUpdateProduct(p.id, { stockStatus: e.target.value }))}
              aria-label={`Stock de ${p.name}`}
              className="hidden h-9 shrink-0 rounded-lg bg-white px-2 text-sm ring-1 ring-zinc-200 sm:block"
            >
              {Object.entries(stockLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <div className="flex shrink-0">
              <button onClick={() => act(() => setProductActive(p.id, !p.active))} aria-label={p.active ? "Ocultar" : "Publicar"} title={p.active ? "Ocultar" : "Publicar"} className="grid h-10 w-10 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100">
                {p.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button
                onClick={() => act(async () => {
                  const r = await duplicateProduct(p.id)
                  if (r.ok && r.data) router.push(`/admin/productos/${(r.data as { id: string }).id}`)
                })}
                aria-label="Duplicar"
                title="Duplicar"
                className="hidden h-10 w-10 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 sm:grid"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function PriceEdit({ product, onSave }: { product: Product; onSave: (v: number | null) => void }) {
  const [v, setV] = useState(product.price?.toString() ?? "")
  return (
    <label className="relative block">
      <span className="sr-only">Precio de {product.name}</span>
      <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400">{product.currency === "USD" ? "US$" : "$"}</span>
      <input
        value={v}
        inputMode="decimal"
        onChange={(e) => setV(e.target.value.replace(/[^\d.]/g, ""))}
        onBlur={() => v !== (product.price?.toString() ?? "") && onSave(v ? Number(v) : null)}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        placeholder="Sin precio"
        title={product.price ? formatPrice(product.price, product.currency) : "Sin precio"}
        className="h-9 w-full rounded-lg bg-white pl-9 pr-2 text-right text-sm tabular-nums ring-1 ring-zinc-200"
      />
    </label>
  )
}
