/**
 * Resolución de hosts. Sin dependencias de Node: lo usa también el proxy.
 *
 * - PLATFORM_HOSTS: hosts del panel de superadmin (ej. "localhost,admin.midominio.com").
 * - STORE_ROOT_DOMAIN: cada tienda vive en {slug}.STORE_ROOT_DOMAIN además de su dominio propio.
 *   Si empieza con "-" (ej. "-multitiendas.vercel.app") se une con guion: patitas-multitiendas.vercel.app.
 *   Sirve para *.vercel.app, que no admite wildcard: cada dirección se agrega a mano en Vercel.
 */

export function normalizeHost(raw: string | null | undefined): string {
  return (raw ?? "").toLowerCase().trim().replace(/:\d+$/, "").replace(/\.$/, "")
}

export function platformHosts(): string[] {
  return (process.env.PLATFORM_HOSTS ?? "localhost")
    .split(",")
    .map((h) => normalizeHost(h))
    .filter(Boolean)
}

export function isPlatformHost(host: string): boolean {
  return platformHosts().includes(normalizeHost(host))
}

/** Lo que va después del slug, con su separador: ".midominio.com" o "-multitiendas.vercel.app". */
export function storeHostSuffix(): string {
  const root = normalizeHost(process.env.STORE_ROOT_DOMAIN) || "localhost"
  return root.startsWith("-") ? root : `.${root}`
}

/** Si el host es {slug}{sufijo} devuelve el slug. */
export function slugFromHost(host: string): string | null {
  const suffix = storeHostSuffix()
  const h = normalizeHost(host)
  if (!h.endsWith(suffix)) return null
  const slug = h.slice(0, -suffix.length)
  return /^[a-z0-9-]+$/.test(slug) ? slug : null
}

const isLocal = (host: string) => host === "localhost" || host.endsWith(".localhost") || /^\d+\.\d+\.\d+\.\d+$/.test(host)

/** URL pública de una tienda: dominio propio si lo tiene, si no el subdominio. */
export function storeUrl(store: { slug: string; custom_domain?: string | null }): string {
  if (store.custom_domain) return `https://${store.custom_domain}`
  const host = `${store.slug}${storeHostSuffix()}`
  const port = process.env.NODE_ENV === "development" ? `:${process.env.PORT ?? 3000}` : ""
  return isLocal(host) ? `http://${host}${port}` : `https://${host}`
}
