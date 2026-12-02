"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"
import { X } from "lucide-react"
import { track } from "@/lib/analytics"
import { useStore } from "@/components/store/store-context"
import { WhatsappIcon } from "@/components/store/ui"

/**
 * Chat de WhatsApp integrado. Este componente es solo el botón flotante (pesa
 * poco); el panel se descarga recién al abrirlo.
 */
const WhatsAppPanel = dynamic(() => import("@/components/store/whatsapp-panel").then((m) => m.WhatsAppPanel), { ssr: false })

export type WhatsappRequest = { area?: string; text?: string }

export function WhatsAppWidget() {
  const store = useStore()
  const [open, setOpen] = useState(false)
  const [request, setRequest] = useState<WhatsappRequest>({})
  const [nudge, setNudge] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setNudge(true), 6000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<WhatsappRequest>).detail ?? {}
      track("whatsapp_open", { area: detail.area ?? "sin_area", source: "boton" })
      setRequest(detail)
      setOpen(true)
      setNudge(false)
    }
    window.addEventListener("open-whatsapp", onOpen)
    return () => window.removeEventListener("open-whatsapp", onOpen)
  }, [])

  if (!store.contact.whatsapp) return null
  const visible = store.modules.whatsappWidget

  return (
    <div className="fixed bottom-4 right-4 z-[80] flex flex-col items-end gap-3 md:bottom-6 md:right-6 max-md:[body:has(#consent-banner)_&]:-translate-y-40">
      {open && <WhatsAppPanel key={JSON.stringify(request)} request={request} onClose={() => setOpen(false)} />}

      {visible && !open && nudge && (
        <button
          onClick={() => {
            setRequest({})
            setOpen(true)
          }}
          className="hidden animate-rise rounded-brand bg-surface px-4 py-2.5 text-sm font-medium text-text shadow-lg ring-1 ring-black/5 md:block"
        >
          ¿Tenés una consulta? Escribinos 👋
        </button>
      )}

      {(visible || open) && (
        <button
          onClick={() => {
            setRequest({})
            setOpen((v) => !v)
            setNudge(false)
          }}
          aria-label={open ? "Cerrar chat de WhatsApp" : "Abrir chat de WhatsApp"}
          aria-expanded={open}
          className="grid h-14 w-14 place-items-center rounded-full bg-wa text-white shadow-lg shadow-black/20 transition-transform hover:scale-105 active:scale-95"
        >
          {open ? <X className="h-6 w-6" aria-hidden="true" /> : <WhatsappIcon />}
        </button>
      )}
    </div>
  )
}

/** Abre el widget desde cualquier botón del sitio, con área y texto precargados. */
export function openWhatsapp(detail: WhatsappRequest = {}) {
  window.dispatchEvent(new CustomEvent("open-whatsapp", { detail }))
}
