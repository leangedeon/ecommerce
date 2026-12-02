"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { readConsent, saveConsent } from "@/lib/analytics"
import { useStore } from "@/components/store/store-context"

/**
 * Banner de cookies (Consent Mode v2, modo básico).
 *
 * Aparece en la primera visita y se puede reabrir desde el footer. Es compacto a
 * propósito: no tapa el contenido ni el botón de WhatsApp, y su texto es chico
 * para no competir como "elemento más grande" en la métrica LCP.
 */
export function ConsentBanner() {
  const { modules } = useStore()
  const [open, setOpen] = useState(false)
  const [custom, setCustom] = useState(false)
  const [analytics, setAnalytics] = useState(true)
  const [ads, setAds] = useState(true)

  useEffect(() => {
    const stored = readConsent()
    if (!stored) setOpen(true)
    else {
      setAnalytics(stored.analytics)
      setAds(stored.ads)
    }
    const reopen = () => {
      setCustom(true)
      setOpen(true)
    }
    window.addEventListener("open-consent", reopen)
    return () => window.removeEventListener("open-consent", reopen)
  }, [])

  if (!open || !modules.consentBanner) return null

  const decide = (value: { analytics: boolean; ads: boolean }) => {
    saveConsent(value)
    setOpen(false)
  }

  return (
    <div
      id="consent-banner"
      role="dialog"
      aria-label="Preferencias de cookies"
      className="fixed inset-x-3 bottom-3 z-[85] max-w-md animate-rise rounded-brand bg-ink p-4 text-xs text-on-ink/80 shadow-2xl ring-1 ring-on-ink/10 md:inset-x-auto md:left-6 md:bottom-6"
    >
      <p>
        Usamos cookies para medir visitas y mejorar las campañas. Podés aceptarlas, rechazarlas o elegir.{" "}
        <Link href="/privacidad#cookies" className="text-signal underline underline-offset-2">
          Más info
        </Link>
      </p>

      {custom && (
        <fieldset className="mt-3 space-y-2 border-t border-on-ink/10 pt-3">
          <legend className="sr-only">Tipos de cookies</legend>
          <label className="flex min-h-6 items-center justify-between gap-3">
            <span>
              <b className="text-on-ink">Necesarias</b> · preferencias y seguridad
            </span>
            <input type="checkbox" checked disabled className="h-5 w-5" />
          </label>
          <label className="flex min-h-6 cursor-pointer items-center justify-between gap-3">
            <span>
              <b className="text-on-ink">Analíticas</b> · estadísticas de visitas
            </span>
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="h-5 w-5 accent-[var(--signal)]" />
          </label>
          <label className="flex min-h-6 cursor-pointer items-center justify-between gap-3">
            <span>
              <b className="text-on-ink">Publicidad</b> · campañas y redes
            </span>
            <input type="checkbox" checked={ads} onChange={(e) => setAds(e.target.checked)} className="h-5 w-5 accent-[var(--signal)]" />
          </label>
        </fieldset>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => decide({ analytics: true, ads: true })} className="h-9 rounded bg-signal px-4 font-semibold text-signal-ink">
          Aceptar
        </button>
        <button onClick={() => decide({ analytics: false, ads: false })} className="h-9 rounded border border-on-ink/20 px-4 font-semibold text-on-ink">
          Rechazar
        </button>
        {custom ? (
          <button onClick={() => decide({ analytics, ads })} className="h-9 rounded px-3 font-semibold text-on-ink underline underline-offset-2">
            Guardar elección
          </button>
        ) : (
          <button onClick={() => setCustom(true)} className="h-9 rounded px-3 font-semibold text-on-ink underline underline-offset-2">
            Configurar
          </button>
        )}
      </div>
    </div>
  )
}

/** Para el link "Configurar cookies" del footer. */
export function openConsentSettings() {
  window.dispatchEvent(new Event("open-consent"))
}
