"use server"

import { currentHost, getSession } from "@/lib/auth"
import { isPlatformHost, storeUrl } from "@/lib/hosts"
import { db, T } from "@/lib/db"
import { invalidateStore } from "@/lib/cache"
import { encrypt } from "@/lib/crypto"
import { slugify } from "@/lib/utils"
import { createUser, setPassword } from "@/lib/users"
import { passwordProblem, verifyPassword } from "@/lib/password"
import { signImpersonation } from "@/lib/session"
import { mailLayout, sendStoreMail } from "@/lib/mailer"
import { parseRecipients, sendDailyReport } from "@/lib/reports"
import { defaultContent, defaultContact } from "@/lib/defaults"
import type { SalesMode, StoreStatus } from "@/lib/types"

/** Acciones del superadmin. Solo funcionan desde el host de la plataforma con sesión de superadmin. */

export type PlatformResult<T = unknown> = { ok: true; data?: T } | { ok: false; error: string }

async function guard() {
  const s = await getSession("platform")
  if (!s || s.role !== "superadmin" || !isPlatformHost(await currentHost())) throw new Error("No autorizado")
  return s
}

async function run<T>(fn: (s: Awaited<ReturnType<typeof guard>>) => Promise<T>): Promise<PlatformResult<T>> {
  try {
    return { ok: true, data: await fn(await guard()) }
  } catch (e) {
    const err = e as { message?: string; code?: string }
    if (err.code === "23505") return { ok: false, error: "Ese slug o dominio ya lo usa otra tienda." }
    return { ok: false, error: err.message ?? "Error inesperado" }
  }
}

const RESERVED = ["www", "admin", "api", "app", "mail", "superadmin", "static", "cdn"]

function cleanDomain(v: unknown) {
  const d = String(v ?? "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "")
  if (!d) return null
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) throw new Error("El dominio no es válido (ej: reyma.com.ar)")
  return d
}

export async function createStore(input: { name: string; slug: string; adminEmail: string; adminName: string; adminPassword: string }) {
  return run(async () => {
    const name = input.name.trim()
    const slug = slugify(input.slug || name)
    if (!name || !slug) throw new Error("Completá el nombre")
    if (RESERVED.includes(slug)) throw new Error("Ese slug está reservado")
    const { data, error } = await db()
      .from(T.stores)
      .insert({ name, slug, legal_name: name, status: "draft", content: { ...defaultContent, hero: { ...defaultContent.hero, title: name } }, contact: defaultContact, mail: { fromName: name } })
      .select("id")
      .single()
    if (error) throw error
    if (input.adminEmail) {
      const problem = passwordProblem(input.adminPassword)
      if (problem) throw new Error(`Tienda creada, pero el usuario no: ${problem}`)
      await createUser({ storeId: data.id, role: "store_admin", email: input.adminEmail, password: input.adminPassword, name: input.adminName })
    }
    invalidateStore(data.id, { settings: true })
    return { id: data.id as string }
  })
}

const SECTIONS = ["branding", "contact", "seo", "content", "modules"] as const
type Section = (typeof SECTIONS)[number]

/** Guarda una sección JSON completa de la tienda (marca, contacto, SEO, contenido, módulos). */
export async function saveStoreSection(id: string, section: Section, value: Record<string, unknown>) {
  return run(async () => {
    if (!SECTIONS.includes(section)) throw new Error("Sección inválida")
    if (JSON.stringify(value).length > 200_000) throw new Error("Demasiado contenido")
    const { error } = await db().from(T.stores).update({ [section]: value, updated_at: new Date().toISOString() }).eq("id", id)
    if (error) throw error
    invalidateStore(id, { settings: true })
  })
}

export async function saveStoreGeneral(id: string, input: { name: string; legalName: string; slug: string; customDomain: string; status: StoreStatus; salesMode: SalesMode; plan: string; notes: string }) {
  return run(async () => {
    const slug = slugify(input.slug)
    if (!input.name.trim() || !slug) throw new Error("Nombre y slug son obligatorios")
    if (RESERVED.includes(slug)) throw new Error("Ese slug está reservado")
    const { error } = await db()
      .from(T.stores)
      .update({
        name: input.name.trim(),
        legal_name: input.legalName.trim(),
        slug,
        custom_domain: cleanDomain(input.customDomain),
        status: ["draft", "active", "suspended"].includes(input.status) ? input.status : "draft",
        sales_mode: ["catalog", "cart", "mercadopago"].includes(input.salesMode) ? input.salesMode : "catalog",
        plan: input.plan.slice(0, 100),
        notes: input.notes.slice(0, 5000),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
    if (error) throw error
    invalidateStore(id, { settings: true })
  })
}

/** Cuenta de Gmail de la tienda. La clave de aplicación solo se reemplaza si se escribe una nueva. */
export async function saveStoreMail(id: string, input: { gmailUser: string; appPassword: string; fromName: string; notifyTo: string }) {
  return run(async () => {
    const { data: cur, error: e1 } = await db().from(T.stores).select("mail").eq("id", id).single()
    if (e1) throw e1
    const mail = {
      ...(cur.mail ?? {}),
      gmailUser: input.gmailUser.trim().toLowerCase(),
      fromName: input.fromName.trim(),
      notifyTo: input.notifyTo.trim().toLowerCase(),
      ...(input.appPassword.trim() ? { gmailAppPasswordEnc: encrypt(input.appPassword.replace(/\s+/g, "")) } : {}),
    }
    const { error } = await db().from(T.stores).update({ mail, updated_at: new Date().toISOString() }).eq("id", id)
    if (error) throw error
  })
}

export async function sendTestMail(id: string, to: string) {
  return run(async () => {
    const { data } = await db().from(T.stores).select("name, branding").eq("id", id).single()
    await sendStoreMail(id, {
      to,
      subject: `Prueba de envío · ${data?.name}`,
      html: mailLayout({ storeName: data?.name ?? "", color: data?.branding?.colors?.primary ?? "#18181b", title: "¡Funciona! ✅", body: "<p>La cuenta de Gmail de la tienda está bien configurada. Desde ahora salen por acá los avisos de consultas, bienvenidas y recuperación de contraseña.</p>" }),
    })
  })
}

/* --------------------------- Reporte diario --------------------------- */

/** Reporte diario por email: activado y destinatarios separados por ";". */
export async function saveStoreReports(id: string, input: { daily: boolean; recipients: string }) {
  return run(async () => {
    const { valid, invalid } = parseRecipients(input.recipients)
    if (invalid.length) throw new Error(`No son emails válidos: ${invalid.join(", ")}`)
    if (input.daily && !valid.length) throw new Error("Agregá al menos un destinatario")
    const { data: cur, error: e1 } = await db().from(T.stores).select("reports").eq("id", id).single()
    if (e1) throw e1.code === "42703" ? new Error("Falta correr la migración 005_reports.sql en Supabase") : e1
    const reports = { ...(cur.reports ?? {}), daily: input.daily, recipients: valid.join("; ") }
    const { error } = await db().from(T.stores).update({ reports, updated_at: new Date().toISOString() }).eq("id", id)
    if (error) throw error
    return { recipients: reports.recipients }
  })
}

/** Manda ya el reporte de ayer a los destinatarios guardados (no cuenta como el envío del día). */
export async function sendReportNow(id: string) {
  return run(async () => sendDailyReport(id))
}

/* ------------------------------ Usuarios ------------------------------ */

export async function createStoreAdmin(storeId: string, input: { email: string; name: string; password: string }) {
  return run(async () => {
    const problem = passwordProblem(input.password)
    if (problem) throw new Error(problem)
    await createUser({ storeId, role: "store_admin", email: input.email, name: input.name, password: input.password })
  })
}

export async function resetUserPassword(userId: string, password: string) {
  return run(async () => {
    const problem = passwordProblem(password)
    if (problem) throw new Error(problem)
    const { data } = await db().from(T.users).select("role").eq("id", userId).single()
    if (data?.role === "superadmin") throw new Error("Para tu propia clave usá Mi cuenta")
    await setPassword(userId, password)
  })
}

export async function setUserActive(userId: string, active: boolean) {
  return run(async () => {
    const { error } = await db().from(T.users).update({ active }).eq("id", userId).neq("role", "superadmin")
    if (error) throw error
  })
}

export async function deleteStoreUser(userId: string) {
  return run(async () => {
    const { error } = await db().from(T.users).delete().eq("id", userId).eq("role", "store_admin")
    if (error) throw error
  })
}

/** Link de un solo uso (60 s) para entrar al panel de la tienda como superadmin. */
export async function impersonateUrl(storeId: string) {
  return run(async (s) => {
    const { data, error } = await db().from(T.stores).select("slug, custom_domain").eq("id", storeId).single()
    if (error) throw error
    const token = await signImpersonation(s.userId, s.email, storeId)
    return `${storeUrl(data)}/api/staff/impersonate?token=${encodeURIComponent(token)}`
  })
}

export async function changePlatformPassword(current: string, next: string) {
  return run(async (s) => {
    const problem = passwordProblem(next)
    if (problem) throw new Error(problem)
    const { data } = await db().from(T.users).select("password_hash").eq("id", s.userId).single()
    if (!data || !(await verifyPassword(current, data.password_hash))) throw new Error("La contraseña actual no es correcta")
    await setPassword(s.userId, next)
  })
}

/** Borra la tienda y todo su contenido. Pide escribir el slug para confirmar. */
export async function deleteStore(id: string, confirmSlug: string) {
  return run(async () => {
    const { data } = await db().from(T.stores).select("slug").eq("id", id).single()
    if (!data || data.slug !== confirmSlug.trim()) throw new Error("El slug no coincide")
    const { error } = await db().from(T.stores).delete().eq("id", id)
    if (error) throw error
    invalidateStore(id, { settings: true })
  })
}

/* ------------------------------ Cobro del plan ------------------------------ */

/**
 * exempt = true: la tienda deja de depender del pago (la maneja el superadmin).
 * false: vuelve al cobro automático (queda bloqueada si no tiene período pago).
 */
export async function setBillingExempt(id: string, exempt: boolean) {
  return run(async () => {
    const { data } = await db().from(T.stores).select("paid_until, billing").eq("id", id).single()
    const paid = data?.paid_until && new Date(data.paid_until).getTime() > Date.now()
    const status = exempt ? "exempt" : data?.billing?.preapprovalId ? (paid ? "active" : "past_due") : paid ? "active" : "pending"
    const { error } = await db().from(T.stores).update({ billing_status: status, billing: { ...(data?.billing ?? {}), blocked: undefined }, updated_at: new Date().toISOString() }).eq("id", id)
    if (error) throw error
    invalidateStore(id, { settings: true })
  })
}

/** Extiende el período pago a mano (p. ej. pagó por transferencia). */
export async function extendPaidUntil(id: string, until: string) {
  return run(async () => {
    const d = new Date(until)
    if (Number.isNaN(d.getTime())) throw new Error("Fecha inválida")
    const { data } = await db().from(T.stores).select("billing_status").eq("id", id).single()
    const status = data?.billing_status === "exempt" ? "exempt" : d.getTime() > Date.now() ? "active" : "past_due"
    const { error } = await db().from(T.stores).update({ paid_until: d.toISOString(), billing_status: status, updated_at: new Date().toISOString() }).eq("id", id)
    if (error) throw error
    invalidateStore(id, { settings: true })
  })
}

export async function syncBillingNow(id: string) {
  return run(async () => {
    const { syncStoreBilling } = await import("@/lib/billing")
    await syncStoreBilling(id)
  })
}

/**
 * App de OneSignal de la tienda (una por dominio). La API key se guarda cifrada
 * y solo se reemplaza si se escribe una nueva. App ID vacío = usar la del .env.
 */
export async function saveStorePush(id: string, input: { appId: string; apiKey: string }) {
  return run(async () => {
    const appId = input.appId.trim().toLowerCase()
    const apiKey = input.apiKey.trim()
    if (appId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(appId)) throw new Error("El App ID tiene el formato 00000000-0000-0000-0000-000000000000.")
    if (apiKey && !/^[\w-]{20,}$/.test(apiKey)) throw new Error("La API key no parece válida. Copiala completa desde OneSignal.")
    const { data: cur, error: e1 } = await db().from(T.stores).select("push").eq("id", id).single()
    if (e1) throw e1.code === "42703" ? new Error("Falta correr la migración supabase/migrations/004_push.sql en Supabase.") : e1
    const prev = (cur.push ?? {}) as { appId?: string; apiKeyEnc?: string }
    // Si cambia la app, la key anterior ya no sirve.
    const keepKey = !apiKey && prev.appId === appId ? prev.apiKeyEnc : undefined
    const push = appId ? { appId, ...(apiKey ? { apiKeyEnc: encrypt(apiKey) } : keepKey ? { apiKeyEnc: keepKey } : {}) } : {}
    const { error } = await db().from(T.stores).update({ push, updated_at: new Date().toISOString() }).eq("id", id)
    if (error) throw error
    invalidateStore(id, { settings: true })
  })
}
