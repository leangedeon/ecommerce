import "server-only"
import { db, T } from "@/lib/db"
import { hashPassword, verifyPassword } from "@/lib/password"
import { randomToken, sha256 } from "@/lib/crypto"
import type { UserRole } from "@/lib/types"

export type UserRow = {
  id: string
  store_id: string | null
  role: UserRole
  email: string
  password_hash: string
  name: string
  phone: string
  active: boolean
  last_login_at: string | null
  created_at: string
}

const norm = (e: string) => e.trim().toLowerCase()

export async function findUser(storeId: string | null, email: string): Promise<UserRow | null> {
  let q = db().from(T.users).select("*").eq("email", norm(email))
  q = storeId ? q.eq("store_id", storeId) : q.is("store_id", null)
  const { data } = await q.maybeSingle()
  return data as UserRow | null
}

// Hash de relleno para comparar aunque el usuario no exista (mismo tiempo de respuesta).
let dummy: Promise<string> | null = null
const dummyHash = () => (dummy ??= hashPassword("relleno-para-igualar-tiempos"))

/** Login: devuelve el usuario si la clave es correcta, está activo y tiene uno de los roles pedidos. */
export async function authenticate(storeId: string | null, email: string, password: string, roles: UserRole[]) {
  const user = await findUser(storeId, email)
  // Un hash inválido (p. ej. cuentas de demo sin clave) cuenta como clave incorrecta.
  const ok = await verifyPassword(password, user?.password_hash?.startsWith("$2") ? user.password_hash : await dummyHash()).catch(() => false)
  if (!user || !ok || !user.active || !roles.includes(user.role)) return null
  await db().from(T.users).update({ last_login_at: new Date().toISOString() }).eq("id", user.id)
  return user
}

export async function createUser(input: { storeId: string | null; role: UserRole; email: string; password: string; name?: string; phone?: string }) {
  const { data, error } = await db()
    .from(T.users)
    .insert({ store_id: input.storeId, role: input.role, email: norm(input.email), password_hash: await hashPassword(input.password), name: input.name ?? "", phone: input.phone ?? "" })
    .select("*")
    .single()
  if (error) {
    if (error.code === "23505") throw new Error("Ya existe una cuenta con ese email.")
    throw error
  }
  return data as UserRow
}

export async function setPassword(userId: string, password: string) {
  const { error } = await db().from(T.users).update({ password_hash: await hashPassword(password), updated_at: new Date().toISOString() }).eq("id", userId)
  if (error) throw error
}

/** Crea un token de un solo uso (1 h). Solo se guarda el hash. */
export async function createResetToken(userId: string) {
  const token = randomToken()
  await db().from(T.resets).insert({ user_id: userId, token_hash: sha256(token), expires_at: new Date(Date.now() + 3600_000).toISOString() })
  return token
}

export async function consumeResetToken(token: string): Promise<UserRow | null> {
  const { data } = await db().from(T.resets).select("id, user_id, expires_at, used_at").eq("token_hash", sha256(token)).maybeSingle()
  if (!data || data.used_at || new Date(data.expires_at) < new Date()) return null
  await db().from(T.resets).update({ used_at: new Date().toISOString() }).eq("id", data.id)
  const { data: user } = await db().from(T.users).select("*").eq("id", data.user_id).single()
  return user as UserRow
}

export const toSession = (u: UserRow, kind: "platform" | "staff" | "customer" | "owner") => ({ userId: u.id, email: u.email, name: u.name, role: u.role, storeId: u.store_id, kind })
