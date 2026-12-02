import "server-only"
import { NextResponse } from "next/server"
import { normalizeHost } from "@/lib/hosts"

/** Límite simple por IP en memoria (por instancia). Frena abusos obvios sin depender de servicios externos. */
const hits = new Map<string, { n: number; reset: number }>()
export function rateLimit(req: Request, key: string, max = 10, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local"
  const k = `${key}:${ip}`
  const now = Date.now()
  const e = hits.get(k)
  if (!e || e.reset < now) {
    hits.set(k, { n: 1, reset: now + windowMs })
    if (hits.size > 5000) for (const [kk, v] of hits) if (v.reset < now) hits.delete(kk)
    return true
  }
  e.n++
  return e.n <= max
}

/** Rechaza POST de otros orígenes (CSRF), además de las cookies SameSite=Lax. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin")
  if (!origin) return true
  const host = normalizeHost(req.headers.get("x-forwarded-host") ?? req.headers.get("host"))
  try {
    return normalizeHost(new URL(origin).host) === host
  } catch {
    return false
  }
}

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status })
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status })

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T
  } catch {
    return null
  }
}

export const str = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "")
