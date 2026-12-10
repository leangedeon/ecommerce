"use client"

import { useEffect, useState } from "react"
import { Bell, X } from "lucide-react"
import { useStore } from "@/components/store/store-context"
import { buttonBase } from "@/components/store/ui"
import { cn } from "@/lib/utils"

/**
 * Cartel de la home para suscribirse a las notificaciones push (OneSignal).
 * Solo en los planes que las incluyen (store.push).
 *
 * Cada tienda usa su propia app de OneSignal (store.pushAppId: una por dominio).
 * Igual se etiqueta cada suscriptor con store_id, por si la tienda usa la app
 * de respaldo compartida del .env: el panel le envía solo a los de su tienda.
 *
 * El SDK se carga recién cuando el cartel se va a mostrar (no pesa en el resto
 * de las visitas), y antes del clic: el pedido de permiso tiene que salir
 * directo del gesto del usuario o Safari lo bloquea.
 */

const SDK_URL = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"
const DISMISS_KEY = "push-banner-dismissed"
const DISMISS_DAYS = 30

type OneSignalApi = {
  init: (o: Record<string, unknown>) => Promise<void>
  Notifications: { permission: boolean; requestPermission: () => Promise<void> }
  User: { addTag: (k: string, v: string) => void }
}

declare global {
  interface Window {
    OneSignalDeferred?: ((os: OneSignalApi) => void | Promise<void>)[]
  }
}

let ready: Promise<OneSignalApi> | null = null

function loadOneSignal(appId: string): Promise<OneSignalApi> {
  ready ??= new Promise((resolve, reject) => {
    window.OneSignalDeferred = window.OneSignalDeferred || []
    window.OneSignalDeferred.push(async (os) => {
      try {
        await os.init({
          appId,
          serviceWorkerPath: "OneSignalSDKWorker.js",
          allowLocalhostAsSecureOrigin: true,
          notifyButton: { enable: false },
        })
        resolve(os)
      } catch (e) {
        reject(e)
      }
    })
    const s = document.createElement("script")
    s.src = SDK_URL
    s.defer = true
    s.onerror = () => reject(new Error("No se pudo cargar OneSignal"))
    document.head.appendChild(s)
  })
  return ready
}

const supported = () => typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator && "PushManager" in window

function dismissedRecently() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY))
    return at > 0 && Date.now() - at < DISMISS_DAYS * 86_400_000
  } catch {
    return false
  }
}

export function PushBanner() {
  const store = useStore()
  const appId = store.pushAppId
  const [state, setState] = useState<"hidden" | "offer" | "asking" | "done" | "error">("hidden")

  useEffect(() => {
    if (!store.push || !appId || !supported()) return
    // Ya suscripto: se reafirma el tag por si se limpió.
    if (Notification.permission === "granted") {
      loadOneSignal(appId).then((o) => o.Notifications.permission && o.User.addTag("store_id", store.id)).catch(() => {})
      return
    }
    if (Notification.permission === "default" && !dismissedRecently()) {
      loadOneSignal(appId).catch(() => {})
      setState("offer")
    }
  }, [store.push, store.id, appId])

  if (state === "hidden") return null

  const subscribe = async () => {
    setState("asking")
    try {
      const os = await loadOneSignal(appId)
      await os.Notifications.requestPermission()
      if (os.Notifications.permission) {
        os.User.addTag("store_id", store.id)
        setState("done")
      } else {
        setState("hidden")
      }
    } catch {
      setState("error")
    }
  }

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {}
    setState("hidden")
  }

  return (
    <section aria-label="Notificaciones" className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center md:px-6">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-signal text-signal-ink">
          <Bell className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1" aria-live="polite">
          {state === "done" ? (
            <>
              <p className="font-semibold">¡Listo! Ya estás suscripto.</p>
              <p className="text-sm text-muted">Te avisamos de ofertas y novedades de {store.name}.</p>
            </>
          ) : state === "error" ? (
            <>
              <p className="font-semibold">No pudimos activar las notificaciones.</p>
              <p className="text-sm text-muted">Revisá los permisos del navegador e intentá de nuevo.</p>
            </>
          ) : (
            <>
              <p className="font-semibold">Enterate primero de las ofertas</p>
              <p className="text-sm text-muted">Activá las notificaciones y te avisamos de promociones y novedades. Podés desactivarlas cuando quieras.</p>
            </>
          )}
        </div>
        {state === "done" ? (
          <button onClick={() => setState("hidden")} className={cn(buttonBase, "border border-current/20 hover:border-current/50")}>
            Cerrar
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button onClick={subscribe} disabled={state === "asking"} className={cn(buttonBase, "bg-signal text-signal-ink disabled:opacity-60")}>
              {state === "asking" ? "Activando…" : state === "error" ? "Reintentar" : "Activar notificaciones"}
            </button>
            <button onClick={dismiss} aria-label="Ahora no" className="grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-paper hover:text-text">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
