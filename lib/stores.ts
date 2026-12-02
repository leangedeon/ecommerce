import "server-only"
import { cache } from "react"
import { unstable_cache } from "next/cache"
import { db, T } from "@/lib/db"
import { normalizeStore } from "@/lib/defaults"
import { normalizeHost, slugFromHost } from "@/lib/hosts"
import { tags } from "@/lib/cache"
import type { Store, StoreRow } from "@/lib/types"

async function fetchStoreRow(host: string): Promise<StoreRow | null> {
  const h = normalizeHost(host)
  const bare = h.replace(/^www\./, "")
  const slug = slugFromHost(h)
  const filters = [`custom_domain.eq."${bare}"`]
  if (slug) filters.push(`slug.eq."${slug}"`)
  const { data, error } = await db().from(T.stores).select("*").or(filters.join(",")).limit(1).maybeSingle()
  if (error) throw error
  return data as StoreRow | null
}

/** Tienda por host, cacheada hasta que se guarde algo desde el admin. */
export const getStoreRowByHost = cache((host: string) =>
  unstable_cache(() => fetchStoreRow(host), ["store-by-host", normalizeHost(host)], { tags: [tags.stores], revalidate: 3600 })(),
)

export const getStoreByHost = cache(async (host: string): Promise<Store | null> => {
  const row = await getStoreRowByHost(host)
  return row ? normalizeStore(row) : null
})

export async function getStoreRowById(id: string): Promise<StoreRow | null> {
  const { data, error } = await db().from(T.stores).select("*").eq("id", id).maybeSingle()
  if (error) throw error
  return data as StoreRow | null
}

export async function listStoreRows(): Promise<StoreRow[]> {
  const { data, error } = await db().from(T.stores).select("*").order("created_at", { ascending: false })
  if (error) throw error
  return (data ?? []) as StoreRow[]
}
