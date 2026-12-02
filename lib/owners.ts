import "server-only"
import { db, T } from "@/lib/db"
import { verifyPassword } from "@/lib/password"
import type { UserRow } from "@/lib/users"
import type { StoreRow } from "@/lib/types"

/**
 * Dueños de tiendas autogestionadas: el usuario store_admin que se registró
 * (stores.owner_user_id). Entran a /cuenta en el dominio de la plataforma.
 */

const norm = (e: string) => e.trim().toLowerCase()

/** Tienda de la que el email ya es dueño (para no registrar dos veces). */
export async function ownedStoreByEmail(email: string) {
  const { data: users } = await db().from(T.users).select("id").eq("email", norm(email)).eq("role", "store_admin")
  const ids = (users ?? []).map((u) => u.id as string)
  if (!ids.length) return null
  const { data } = await db().from(T.stores).select("id, slug, name").in("owner_user_id", ids).limit(1).maybeSingle()
  return data as { id: string; slug: string; name: string } | null
}

export async function authenticateOwner(email: string, password: string): Promise<UserRow | null> {
  const { data: users } = await db().from(T.users).select("*").eq("email", norm(email)).eq("role", "store_admin").eq("active", true)
  const rows = (users ?? []) as UserRow[]
  if (!rows.length) {
    await verifyPassword(password, "$2a$12$C6UzMDM.H6dfI/f/IKcEeO5nYk1x6R7S9pQ1bKXGqfR6S9pQ1bKXG").catch(() => false)
    return null
  }
  const { data: owned } = await db().from(T.stores).select("owner_user_id").in("owner_user_id", rows.map((r) => r.id))
  const ownerIds = new Set((owned ?? []).map((o) => o.owner_user_id as string))
  for (const u of rows.filter((r) => ownerIds.has(r.id))) {
    if (await verifyPassword(password, u.password_hash).catch(() => false)) {
      await db().from(T.users).update({ last_login_at: new Date().toISOString() }).eq("id", u.id)
      return u
    }
  }
  return null
}

export async function ownerStore(userId: string, storeId: string): Promise<StoreRow | null> {
  const { data } = await db().from(T.stores).select("*").eq("id", storeId).eq("owner_user_id", userId).maybeSingle()
  return data as StoreRow | null
}
