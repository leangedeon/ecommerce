import "server-only"
import { db, T } from "@/lib/db"
import { slugify } from "@/lib/utils"

/** Subdominios que no puede tomar una tienda. */
export const RESERVED_SLUGS = ["www", "admin", "api", "app", "mail", "superadmin", "static", "cdn", "cuenta", "registro", "ingresar", "soporte", "ayuda", "blog", "tienda", "tiendas", "demo", "multitienda", "multitiendas"]

export function cleanSlug(v: string) {
  return slugify(v).slice(0, 40).replace(/-+$/, "")
}

/** null si está libre; si no, el motivo. */
export async function slugProblem(slug: string): Promise<string | null> {
  if (slug.length < 3) return "Usá al menos 3 letras."
  if (RESERVED_SLUGS.includes(slug)) return "Esa dirección está reservada."
  const { data } = await db().from(T.stores).select("id").eq("slug", slug).maybeSingle()
  return data ? "Esa dirección ya está tomada." : null
}
