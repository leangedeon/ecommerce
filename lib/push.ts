import "server-only"

/**
 * Notificaciones push con OneSignal. Una sola app para toda la plataforma:
 * cada suscriptor lleva el tag store_id (ver components/store/push-banner.tsx)
 * y los envíos filtran por ese tag, así cada tienda le escribe solo a los suyos.
 *
 * Variables: NEXT_PUBLIC_ONESIGNAL_APP_ID y ONESIGNAL_REST_API_KEY.
 */

const API = "https://api.onesignal.com/notifications"

export const pushConfigured = () => !!process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID && !!process.env.ONESIGNAL_REST_API_KEY

/** Las keys nuevas (os_v2_…) van con "Key"; las legacy de REST API, con "Basic". */
function authHeader(key: string) {
  return key.startsWith("os_v2_") ? `Key ${key}` : `Basic ${key}`
}

export type PushMessage = { title: string; message: string; url?: string; imageUrl?: string }

export async function sendStorePush(storeId: string, msg: PushMessage): Promise<{ id: string }> {
  const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID
  const key = process.env.ONESIGNAL_REST_API_KEY
  if (!appId || !key) throw new Error("Las notificaciones push no están configuradas (faltan las variables de OneSignal).")

  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authHeader(key) },
    body: JSON.stringify({
      app_id: appId,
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
  if (!res.ok) throw new Error(`OneSignal rechazó el envío (${res.status}).`)
  // Sin suscriptores OneSignal responde 200 sin id y con un aviso en errors.
  if (!data.id) {
    const errors = JSON.stringify(data.errors ?? "")
    if (/not subscribed|no.*recipients/i.test(errors)) throw new Error("Todavía no hay nadie suscripto a las notificaciones de tu tienda.")
    throw new Error("OneSignal no aceptó la notificación.")
  }
  return { id: data.id }
}
