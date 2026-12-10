"use client"

import { useEffect, useState } from "react"
import { BellRing, Check } from "lucide-react"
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
          // El pedido lo hace nuestro cartel: sin el aviso automático de OneSignal.
          // Solo se respeta si la app está en "Custom Code"; en "Typical Site"
          // hay que apagar el Auto-prompt desde el panel de OneSignal.
          promptOptions: { slidedown: { prompts: [{ type: "push", autoPrompt: false }] } },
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

  const perks = ["Ofertas antes que nadie", "Avisos de ingresos y stock", "Sin spam: desactivalas cuando quieras"]

  return (
    <section aria-label="Notificaciones" className="bg-paper px-4 py-6 md:px-6 md:py-8">
      <div className="relative mx-auto max-w-7xl animate-rise overflow-hidden rounded-brand bg-surface ring-1 ring-line">
        {/* Brillo de marca de fondo */}
        <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full bg-signal/15 blur-3xl" />
        <div className="relative flex flex-col gap-5 p-5 md:flex-row md:items-center md:gap-8 md:p-7">
          <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-signal text-signal-ink shadow-lg shadow-signal/25">
            {state === "done" ? <Check className="h-7 w-7" aria-hidden="true" /> : <BellRing className="h-7 w-7 motion-safe:animate-[bell_2.4s_ease-in-out_1s_infinite] origin-top" aria-hidden="true" />}
            {state === "offer" && (
              <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4 w-4">
                <span className="absolute inline-flex h-full w-full rounded-full bg-signal-strong opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-surface bg-signal-strong" />
              </span>
            )}
          </span>

          <div className="min-w-0 flex-1" aria-live="polite">
            {state === "done" ? (
              <>
                <p className="font-display text-xl font-bold md:text-2xl">¡Listo! Ya estás suscripto</p>
                <p className="mt-1 text-sm text-muted">Te vamos a avisar de las ofertas y novedades de {store.name}.</p>
              </>
            ) : state === "error" ? (
              <>
                <p className="font-display text-xl font-bold md:text-2xl">No pudimos activar las notificaciones</p>
                <p className="mt-1 text-sm text-muted">Revisá que el navegador no las tenga bloqueadas para este sitio e intentá de nuevo.</p>
              </>
            ) : (
              <>
                <p className="font-display text-xl font-bold leading-tight md:text-2xl">Enterate primero de las ofertas de {store.name}</p>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted">
                  {perks.map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <Check className="h-4 w-4 shrink-0 text-signal-strong" aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          {state === "done" ? (
            <button onClick={() => setState("hidden")} className={cn(buttonBase, "self-start border border-current/20 hover:border-current/50 md:self-auto")}>
              Cerrar
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={subscribe} disabled={state === "asking"} className={cn(buttonBase, "flex-1 bg-signal text-signal-ink disabled:opacity-60 md:flex-none")}>
                <BellRing className="h-4 w-4" aria-hidden="true" />
                {state === "asking" ? "Activando…" : state === "error" ? "Reintentar" : "Quiero recibirlas"}
              </button>
              <button onClick={dismiss} className="h-11 shrink-0 rounded-full px-4 text-sm font-medium text-muted hover:bg-paper hover:text-text">
                Ahora no
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
