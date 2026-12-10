import "server-only"
import { db, T } from "@/lib/db"
import { decrypt } from "@/lib/crypto"
import type { PushSettings } from "@/lib/types"

/**
 * Notificaciones push con OneSignal. Cada tienda tiene su propia app (OneSignal
 * admite un solo dominio por app): App ID y API key se cargan desde el
 * superadmin, pestaña Notificaciones. Si la tienda no tiene, se usan
 * NEXT_PUBLIC_ONESIGNAL_APP_ID y ONESIGNAL_REST_API_KEY como respaldo.
 *
 * Los suscriptores llevan además el tag store_id (ver push-banner.tsx): con la
 * app de respaldo compartida, el envío filtra por ese tag.
 */

const API = "https://api.onesignal.com/notifications"

/** Las keys nuevas (os_v2_…) van con "Key"; las legacy de REST API, con "Basic". */
function authHeader(key: string) {
  return key.startsWith("os_v2_") ? `Key ${key}` : `Basic ${key}`
}

/** Credenciales con las que envía la tienda: las propias o las del .env. */
export async function storePushCredentials(storeId: string): Promise<{ appId: string; apiKey: string } | null> {
  const { data, error } = await db().from(T.stores).select("push").eq("id", storeId).single()
  // 42703: todavía no se corrió la migración 004 (no existe la columna push).
  if (error && error.code !== "42703") throw error
  const own = (data?.push ?? {}) as Partial<PushSettings>
  if (own.appId && own.apiKeyEnc) return { appId: own.appId, apiKey: decrypt(own.apiKeyEnc) }
  if (own.appId) return null // App propia sin key: no se puede mandar con la del .env (es de otra app).
  const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID
  const apiKey = process.env.ONESIGNAL_REST_API_KEY
  return appId && apiKey ? { appId, apiKey } : null
}

export type PushMessage = { title: string; message: string; url?: string; imageUrl?: string }

export async function sendStorePush(storeId: string, msg: PushMessage): Promise<{ id: string }> {
  const creds = await storePushCredentials(storeId)
  if (!creds) throw new Error("Las notificaciones push de esta tienda no están configuradas (falta la API key de OneSignal).")

  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authHeader(creds.apiKey) },
    body: JSON.stringify({
      app_id: creds.appId,
      target_channel: "push",
      filters: [{ field: "tag", key: "store_id", relation: "=", value: storeId }],
      // OneSignal exige "en" aunque el contenido sea en castellano.
      headings: { en: msg.title, es: msg.title },
      contents: { en: msg.message, es: msg.message },
      ...(msg.url ? { url: msg.url } : {}),
      ...(msg.imageUrl ? { chrome_web_image: msg.imageUrl, big_picture: msg.imageUrl } : {}),
    }),
    cache: "no-store",
  })
  const data = (await res.json().catch(() => ({}))) as { id?: string; errors?: unknown }
  if (res.status === 401 || res.status === 403) throw new Error("OneSignal rechazó la API key. Revisala en el superadmin.")
  if (!res.ok) throw new Error(`OneSignal rechazó el envío (${res.status}).`)
  // Sin suscriptores OneSignal responde 200 sin id y con un aviso en errors.
  if (!data.id) {
    const errors = JSON.stringify(data.errors ?? "")
    if (/not subscribed|no.*recipients/i.test(errors)) throw new Error("Todavía no hay nadie suscripto a las notificaciones de tu tienda.")
    throw new Error("OneSignal no aceptó la notificación.")
  }
  return { id: data.id }
}
