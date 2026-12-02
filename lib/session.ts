import { SignJWT, jwtVerify } from "jose"
import type { UserRole } from "@/lib/types"

/**
 * Sesiones con JWT firmado en cookie httpOnly (sin Supabase Auth).
 * Módulo sin "server-only" porque el proxy también verifica tokens.
 *
 *  - ec_platform: superadmin, en el host de la plataforma.
 *  - ec_staff:    panel de la tienda (admin de la tienda o superadmin entrando a ella).
 *  - ec_customer: cuenta del comprador.
 *  - ec_owner:    dueño de una tienda autogestionada, en el host de la plataforma (/cuenta).
 *
 * Cada cookie vive en su propio dominio, así que una sesión de una tienda no
 * sirve en otra; igual el token lleva storeId y se valida contra el host.
 */

export type SessionKind = "platform" | "staff" | "customer" | "owner"
export const COOKIE: Record<SessionKind, string> = { platform: "ec_platform", staff: "ec_staff", customer: "ec_customer", owner: "ec_owner" }

export type Session = { userId: string; email: string; name: string; role: UserRole; storeId: string | null; kind: SessionKind }

const TTL: Record<SessionKind, number> = { platform: 60 * 60 * 12, staff: 60 * 60 * 24 * 7, customer: 60 * 60 * 24 * 30, owner: 60 * 60 * 24 * 30 }
export const sessionMaxAge = (kind: SessionKind) => TTL[kind]

function secret() {
  const s = process.env.JWT_SECRET
  if (!s) throw new Error("Falta JWT_SECRET")
  return new TextEncoder().encode(s)
}

export async function signSession(s: Session) {
  return new SignJWT({ ...s })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${TTL[s.kind]}s`)
    .sign(secret())
}

export async function verifySession(token: string | undefined, kind: SessionKind): Promise<Session | null> {
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, secret())
    if (payload.kind !== kind) return null
    return payload as unknown as Session
  } catch {
    return null
  }
}

/** Token corto para que el superadmin entre al panel de una tienda (en otro dominio). */
export async function signImpersonation(userId: string, email: string, storeId: string) {
  return new SignJWT({ userId, email, storeId, purpose: "impersonate" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("60s")
    .sign(secret())
}

export async function verifyImpersonation(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret())
    if (payload.purpose !== "impersonate") return null
    return payload as unknown as { userId: string; email: string; storeId: string }
  } catch {
    return null
  }
}

/** Token corto para que el dueño pase de /cuenta (plataforma) al panel de su tienda (otro dominio). */
export async function signOwnerHandoff(userId: string, storeId: string) {
  return new SignJWT({ userId, storeId, purpose: "owner-handoff" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("60s")
    .sign(secret())
}

export async function verifyOwnerHandoff(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret())
    if (payload.purpose !== "owner-handoff") return null
    return payload as unknown as { userId: string; storeId: string }
  } catch {
    return null
  }
}
