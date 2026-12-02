"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { X } from "lucide-react"
import { useCompare } from "@/components/store/compare"
import { track } from "@/lib/analytics"
import type { Product } from "@/lib/types"
import { formatPrice } from "@/lib/utils"
import { WhatsappButton } from "@/components/store/ui"

/** Tabla comparativa: lee los productos de la URL (?items=a,b) o de la selección guardada. */
export function CompareTable() {
  const { list, toggle } = useCompare()
  const [items, setItems] = useState<Product[] | null>(null)

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("items")
    const slugs = (fromUrl ? fromUrl.split(",") : list.map((i) => i.slug)).slice(0, 3)
    if (!slugs.length) return setItems([])
    fetch(`/api/compare?items=${slugs.map(encodeURIComponent).join(",")}`)
      .then((r) => r.json())
      .then((d) => {
        setItems(d.products ?? [])
        track("compare_view", { items: slugs.join(",") })
      })
      .catch(() => setItems([]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list.length])

  if (!items) return <p className="py-16 text-center text-muted">Cargando…</p>
  if (items.length < 2)
    return (
      <div className="rounded-brand bg-surface p-8 text-center ring-1 ring-line md:p-12">
        <p className="font-display text-2xl font-bold">Elegí al menos 2 productos</p>
        <p className="mt-2 text-muted">Marcá “Comparar” en las tarjetas del catálogo.</p>
        <Link href="/productos" className="mt-6 inline-flex h-12 items-center rounded-brand bg-signal px-6 font-semibold text-signal-ink">Ir al catálogo</Link>
      </div>
    )

  const labels = [...new Set(items.flatMap((p) => p.specs.map((s) => s.label)))]
  return (
    <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <table className="w-full min-w-[640px] table-fixed border-separate border-spacing-0 overflow-hidden rounded-brand bg-surface text-sm ring-1 ring-line">
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 w-36 bg-surface p-4 text-left align-bottom text-xs uppercase text-muted">Producto</th>
            {items.map((p) => (
              <th key={p.id} scope="col" className="p-4 text-left align-top">
                <div className="relative aspect-[4/3] overflow-hidden rounded-brand bg-paper">
                  {p.images[0] && <Image src={p.images[0].src} alt="" fill sizes="240px" className="object-cover" />}
                </div>
                <Link href={`/productos/${p.slug}`} className="mt-3 block font-display text-lg font-bold leading-tight hover:underline">{p.name}</Link>
                <button onClick={() => toggle({ slug: p.slug, name: p.name })} className="mt-1 flex min-h-8 items-center gap-1 text-xs font-normal text-muted hover:text-text">
                  <X className="h-3 w-3" aria-hidden="true" /> Quitar
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_tr:nth-child(odd)]:bg-paper">
          <tr>
            <th scope="row" className="sticky left-0 bg-inherit p-4 text-left font-medium text-muted">Precio</th>
            {items.map((p) => (
              <td key={p.id} className="p-4 font-semibold">{p.showPrice && p.price ? formatPrice(p.price, p.currency) : "Consultar"}</td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="sticky left-0 bg-inherit p-4 text-left font-medium text-muted">Marca</th>
            {items.map((p) => <td key={p.id} className="p-4">{p.brand?.name ?? "—"}</td>)}
          </tr>
          {labels.map((l) => (
            <tr key={l}>
              <th scope="row" className="sticky left-0 bg-inherit p-4 text-left font-medium text-muted">{l}</th>
              {items.map((p) => <td key={p.id} className="p-4">{p.specs.find((s) => s.label === l)?.value ?? "—"}</td>)}
            </tr>
          ))}
          <tr>
            <td className="sticky left-0 bg-inherit p-4" />
            {items.map((p) => (
              <td key={p.id} className="p-4">
                <WhatsappButton text={`Quiero consultar por ${p.name}.`} className="h-10 w-full px-3 text-xs">Consultar</WhatsappButton>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
