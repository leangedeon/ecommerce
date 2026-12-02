import "server-only"
import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"
import { COOKIE, sessionMaxAge, signSession, verifySession, type Session, type SessionKind } from "@/lib/session"
import { getStoreByHost } from "@/lib/stores"
import { normalizeHost } from "@/lib/hosts"

export async function getSession(kind: SessionKind): Promise<Session | null> {
  const jar = await cookies()
  return verifySession(jar.get(COOKIE[kind])?.value, kind)
}

export async function setSession(s: Session) {
  const jar = await cookies()
  jar.set(COOKIE[s.kind], await signSession(s), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionMaxAge(s.kind),
  })
}

export async function clearSession(kind: SessionKind) {
  const jar = await cookies()
  jar.delete(COOKIE[kind])
}

export async function currentHost() {
  const h = await headers()
  return normalizeHost(h.get("x-forwarded-host") ?? h.get("host"))
}

/** Tienda del host actual (para route handlers y server actions). Null si está impaga. */
export async function currentStore() {
  const store = await getStoreByHost(await currentHost())
  return store && !store.billingBlocked ? store : null
}

/** Dueño de tienda autogestionada (en el host de la plataforma). */
export async function requireOwner() {
  const s = await getSession("owner")
  if (!s || s.role !== "store_admin" || !s.storeId) redirect("/ingresar")
  return s
}

export async function requireSuperadmin() {
  const s = await getSession("platform")
  if (!s || s.role !== "superadmin") redirect("/superadmin/login")
  return s
}

/** Panel de la tienda: admin de esa tienda o superadmin que entró a ella. */
export async function requireStaff(storeId: string, loginPath = "/admin/login") {
  const s = await getSession("staff")
  if (!s || s.storeId !== storeId || (s.role !== "store_admin" && s.role !== "superadmin")) redirect(loginPath)
  return s
}

export async function getCustomer(storeId: string) {
  const s = await getSession("customer")
  return s && s.storeId === storeId && s.role === "customer" ? s : null
}
