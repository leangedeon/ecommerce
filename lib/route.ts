import "server-only"
import { getStoreByHost } from "@/lib/stores"
import type { Store } from "@/lib/types"

export type HostCtx = { params: Promise<{ host: string }> }

/** Tienda para los route handlers de [host] (sitemap, robots, íconos…). */
export async function storeForRoute(ctx: { params: Promise<{ host: string }> }): Promise<Store | null> {
  const store = await getStoreByHost(decodeURIComponent((await ctx.params).host))
  return store && store.status !== "suspended" && !store.billingBlocked ? store : null
}

export const notFoundResponse = () => new Response("Not found", { status: 404 })

/** Cache en CDN: 1 h fresco, 1 día sirviendo viejo mientras se regenera. */
export const cdnCache = { "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" }
