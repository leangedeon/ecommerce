"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronRight, Send, X } from "lucide-react"
import type { WhatsappRequest } from "@/components/store/whatsapp-widget"
import { useStore } from "@/components/store/store-context"
import { track } from "@/lib/analytics"
import { whatsappLink } from "@/lib/utils"

/**
 * Panel del chat de WhatsApp: elige área, arma el mensaje con el contexto de la
 * página y abre wa.me. El producto que se está mirando lo publica la ficha en
 * `data-wa-product` (y su id en `data-wa-product-id`).
 */
export function WhatsAppPanel({ request, onClose }: { request: WhatsappRequest; onClose: () => void }) {
  const store = useStore()
  const areas = store.contact.whatsappAreas
  const [area, setArea] = useState<string | null>(request.area ?? null)
  const [text, setText] = useState(request.text ?? "")
  const [product, setProduct] = useState<{ name: string; id?: string } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const el = document.querySelector("[data-wa-product]")
    if (el) setProduct({ name: el.getAttribute("data-wa-product")!, id: el.getAttribute("data-wa-product-id") ?? undefined })
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const areaLabel = areas.find((a) => a.id === area)?.label
  const message = [
    "Hola! Les escribo desde la web.",
    areaLabel && `Área: ${areaLabel}.`,
    product && !text.includes(product.name.split(" (")[0]) && `Consulta por: ${product.name}.`,
    text,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div
      role="dialog"
      aria-label="Chat de WhatsApp"
      className="w-[calc(100vw-2rem)] max-w-sm origin-bottom-right animate-rise overflow-hidden rounded-xl bg-white text-[#111] shadow-2xl ring-1 ring-black/5"
    >
      <div className="flex items-center gap-3 bg-[#075e54] px-4 py-3 text-white">
        <span aria-hidden="true" className="relative grid h-10 w-10 place-items-center rounded-full bg-white/15 text-lg font-bold">
          {store.name[0]}
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#075e54] bg-wa" />
        </span>
        <div className="flex-1 leading-tight">
          <div className="font-semibold">{store.name}</div>
          <div className="text-xs text-white/80">Responde en minutos{store.contact.hours ? ` · ${store.contact.hours}` : ""}</div>
        </div>
        <button onClick={onClose} aria-label="Cerrar chat" className="rounded p-1 hover:bg-white/10">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-3 bg-[#ece5dd] p-4">
        <div className="max-w-[85%] rounded-lg rounded-tl-none bg-white px-3 py-2 text-sm shadow-sm">
          {product ? (
            <>
              ¡Hola! 👋 ¿Querés info sobre <b>{product.name}</b>?
            </>
          ) : (
            store.contact.whatsappGreeting
          )}
        </div>

        {areas.length > 0 && (
          <div className="grid gap-1.5">
            {areas.map((a) => (
              <button
                key={a.id}
                onClick={() => {
                  setArea(a.id)
                  inputRef.current?.focus()
                }}
                aria-pressed={area === a.id}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                  area === a.id ? "border-[#075e54] bg-[#dcf8c6]" : "border-transparent bg-white hover:border-black/10"
                }`}
              >
                <span>
                  <span className="block font-medium">{a.label}</span>
                  {a.hint && <span className="block text-xs text-[#555]">{a.hint}</span>}
                </span>
                <ChevronRight className="h-4 w-4 text-[#777]" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>

      <form
        className="flex items-center gap-2 border-t border-black/10 p-3"
        onSubmit={(e) => {
          e.preventDefault()
          track("whatsapp_click", { area: area ?? "sin_area", product: product?.name, productId: product?.id, location: "chat" })
          window.open(whatsappLink(store.contact.whatsapp, message), "_blank", "noopener")
        }}
      >
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Escribí tu consulta…"
          aria-label="Tu consulta"
          className="h-11 flex-1 rounded-full bg-[#f2f2f2] px-4 text-base outline-none focus:ring-2 focus:ring-wa md:text-sm"
        />
        <button type="submit" aria-label="Enviar por WhatsApp" className="grid h-11 w-11 place-items-center rounded-full bg-wa-strong text-white">
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  )
}
