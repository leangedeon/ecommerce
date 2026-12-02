import "server-only"
import { revalidateTag } from "next/cache"

/** Etiquetas de caché. Todo lo de una tienda cuelga de `store:{id}`. */
export const tags = {
  stores: "stores",
  store: (id: string) => `store:${id}`,
}

/** Invalida al instante (no stale-while-revalidate): después de guardar en el admin se ve el cambio. */
export function invalidateStore(id: string, opts: { settings?: boolean } = {}) {
  revalidateTag(tags.store(id), { expire: 0 })
  if (opts.settings) revalidateTag(tags.stores, { expire: 0 })
}
