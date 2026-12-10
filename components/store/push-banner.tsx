"use client"

import { useEffect, useRef, useState } from "react"
import { BellRing, Check, LoaderCircle, X } from "lucide-react"
import { useStore } from "@/components/store/store-context"
import { buttonBase } from "@/components/store/ui"
import { cn } from "@/lib/utils"

/**
 * Dialog de la home para suscribirse a las notificaciones push (OneSignal):
 * se abre a los pocos segundos de entrar, una vez cada 30 días si se cierra.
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

type PushSubscriptionState = { id?: string | null; optedIn?: boolean }

type OneSignalApi = {
  init: (o: Record<string, unknown>) => Promise<void>
  Notifications: { permission: boolean; requestPermission: () => Promise<void> }
  User: {
    addTag: (k: string, v: string) => void
    PushSubscription: PushSubscriptionState & {
      addEventListener: (e: "change", fn: (ev: { current: PushSubscriptionState }) => void) => void
      removeEventListener: (e: "change", fn: (ev: { current: PushSubscriptionState }) => void) => void
    }
  }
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

/** Cuánto se espera a que OneSignal registre la suscripción después del permiso. */
const CONFIRM_TIMEOUT_MS = 15_000

/**
 * Resuelve cuando OneSignal confirma la suscripción (tiene id y está activa).
 * El permiso del navegador llega antes: el alta en OneSignal sigue en segundo plano.
 * Si tarda más de la cuenta resuelve igual: el permiso ya está y el alta termina sola.
 */
function subscriptionConfirmed(os: OneSignalApi): Promise<void> {
  const sub = os.User.PushSubscription
  if (sub.id && sub.optedIn) return Promise.resolve()
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(t)
      sub.removeEventListener("change", onChange)
      resolve()
    }
    const onChange = (ev: { current: PushSubscriptionState }) => ev.current.id && ev.current.optedIn && done()
    const t = setTimeout(done, CONFIRM_TIMEOUT_MS)
    sub.addEventListener("change", onChange)
  })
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

/** Espera antes de abrir el dialog: deja ver la portada primero (y no compite con el LCP). */
const OPEN_DELAY_MS = 2500

type State = "hidden" | "offer" | "asking" | "error"

export function PushBanner() {
  const store = useStore()
  const appId = store.pushAppId
  const [state, setState] = useState<State>("hidden")
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!store.push || !appId || !supported()) return
    // Ya suscripto: se reafirma el tag por si se limpió.
    if (Notification.permission === "granted") {
      loadOneSignal(appId).then((o) => o.Notifications.permission && o.User.addTag("store_id", store.id)).catch(() => {})
      return
    }
    if (Notification.permission !== "default" || dismissedRecently()) return
    loadOneSignal(appId).catch(() => {})
    const t = setTimeout(() => setState("offer"), OPEN_DELAY_MS)
    return () => clearTimeout(t)
  }, [store.push, store.id, appId])

  // El dialog nativo (showModal) da foco, Esc, fondo inerte y capa superior.
  useEffect(() => {
    const d = dialog.current
    if (state !== "hidden" && d && !d.open) {
      d.showModal()
      // El foco va a la acción principal, no a la ✕ (que es la primera del DOM).
      d.querySelector<HTMLButtonElement>("[data-primary]")?.focus()
    }
  }, [state])

  const close = () => {
    dialog.current?.close()
    setState("hidden")
  }

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {}
    close()
  }

  const subscribe = async () => {
    setState("asking")
    try {
      const os = await loadOneSignal(appId)
      await os.Notifications.requestPermission()
      if (os.Notifications.permission) {
        await subscriptionConfirmed(os)
        os.User.addTag("store_id", store.id)
        close()
      } else if (Notification.permission === "default") {
        // Cerró el aviso del navegador sin elegir: no se insiste por un tiempo.
        dismiss()
      } else close()
    } catch {
      setState("error")
    }
  }

  if (state === "hidden") return null

  const perks = ["Ofertas antes que nadie", "Avisos de ingresos y stock", "Sin spam: desactivalas cuando quieras"]

  return (
    <dialog
      ref={dialog}
      aria-labelledby="push-title"
      // Esc o clic en el fondo = "Ahora no".
      onCancel={(e) => {
        e.preventDefault()
        if (state !== "asking") dismiss()
      }}
      onClick={(e) => e.target === e.currentTarget && state !== "asking" && dismiss()}
      aria-busy={state === "asking"}
      className={cn(
        "m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-brand bg-surface p-0 text-text shadow-2xl ring-1 ring-line",
        "backdrop:bg-ink/60",
        "open:animate-[push-in_.35s_cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:open:animate-none",
        // Celular: hoja que sube desde abajo, al alcance del pulgar.
        "max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none",
      )}
    >
      <div className="relative px-6 pb-6 pt-8 text-center sm:px-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-72 rounded-full bg-signal/20 blur-3xl" />
        <button onClick={dismiss} disabled={state === "asking"} aria-label="Cerrar" className="absolute cursor-pointer right-3 top-3 disabled:invisible grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-paper hover:text-text">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-signal text-signal-ink shadow-lg shadow-signal/30">
          <BellRing className="h-8 w-8 origin-top motion-safe:animate-[bell_2.4s_ease-in-out_.6s_infinite]" aria-hidden="true" />
          {state === "offer" && (
            <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4 w-4">
              <span className="absolute inline-flex h-full w-full rounded-full bg-signal-strong opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-surface bg-signal-strong" />
            </span>
          )}
        </span>

        <div aria-live="polite">
          {state === "error" ? (
            <>
              <h2 id="push-title" className="relative mt-5 font-display text-2xl font-bold">No pudimos activarlas</h2>
              <p className="mt-2 text-muted">Revisá que el navegador no tenga las notificaciones bloqueadas para este sitio e intentá de nuevo.</p>
            </>
          ) : (
            <>
              <h2 id="push-title" className="relative mt-5 text-balance font-display text-2xl font-bold leading-tight md:text-3xl">
                Enterate primero de las ofertas de {store.name}
              </h2>
              <ul className="mx-auto mt-5 w-fit space-y-2 text-left text-sm text-muted">
                {perks.map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-signal-strong" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="mt-7 flex flex-col gap-2">
          <button data-primary onClick={subscribe} disabled={state === "asking"} className={cn(buttonBase, "w-full cursor-pointer bg-signal text-signal-ink disabled:cursor-wait disabled:opacity-80")}>
            {state === "asking" ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <BellRing className="h-4 w-4" aria-hidden="true" />
            )}
            {state === "asking" ? "Activando notificaciones…" : state === "error" ? "Reintentar" : "Quiero recibirlas"}
          </button>
          <button onClick={dismiss} disabled={state === "asking"} className="h-11 w-full cursor-pointer rounded-full text-sm font-medium text-muted hover:bg-paper hover:text-text disabled:pointer-events-none disabled:opacity-40">
            Ahora no
          </button>
        </div>
      </div>
    </dialog>
  )
}
