import "server-only"
import { notFound, redirect } from "next/navigation"
import { platformUrl } from "@/lib/platform"
import { getStoreByHost } from "@/lib/stores"
import type { Store } from "@/lib/types"

export type HostParams = Promise<{ host: string }>

/**
 * Tienda a partir del segmento [host] (lo arma el proxy). 404 si no existe o
 * está suspendida; si el plan no está pago (alta autogestionada), manda a la
 * página "tienda pausada" de la plataforma, desde donde el dueño regulariza.
 */
export async function storeFromParams(params: Promise<{ host: string }>): Promise<Store> {
  const { host } = await params
  const store = await getStoreByHost(decodeURIComponent(host))
  if (!store || store.status === "suspended") notFound()
  if (store.billingBlocked) redirect(`${platformUrl()}/tienda-pausada?t=${encodeURIComponent(store.slug)}`)
  return store
}
