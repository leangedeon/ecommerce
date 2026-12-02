"use client"

import { useEffect, useState } from "react"

export type CatalogIndexItem = { slug: string; name: string; model: string; sku: string; brand: string; type: string; category: string; image: string }
let promise: Promise<CatalogIndexItem[]> | null = null

/** Descarga (una vez por sesión) el índice liviano del catálogo de la tienda. */
export function useCatalogIndex() {
  const [data, setData] = useState<CatalogIndexItem[] | null>(null)
  useEffect(() => {
    let alive = true
    promise ??= fetch("/data/catalog.json").then((r) => {
      if (!r.ok) throw new Error("catalog-fetch-failed")
      return r.json()
    })
    promise.then((d) => alive && setData(d)).catch(() => (promise = null))
    return () => {
      alive = false
    }
  }, [])
  return data
}
