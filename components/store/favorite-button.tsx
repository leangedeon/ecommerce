"use client"

import { useEffect, useState } from "react"
import { Heart } from "lucide-react"
import { track } from "@/lib/analytics"

/** Guardar en favoritos (requiere cuenta). Sin sesión lleva al login y vuelve a la ficha. */
export function FavoriteButton({ productId, className = "" }: { productId: string; className?: string }) {
  const [state, setState] = useState<"unknown" | "on" | "off">("unknown")

  useEffect(() => {
    fetch(`/api/account/favorites?productId=${productId}`)
      .then((r) => (r.ok ? r.json() : { favorite: false }))
      .then((d) => setState(d.favorite ? "on" : "off"))
      .catch(() => setState("off"))
  }, [productId])

  const toggle = async () => {
    const res = await fetch("/api/account/favorites", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ productId }) })
    if (res.status === 401) {
      window.location.href = `/cuenta/ingresar?volver=${encodeURIComponent(window.location.pathname)}`
      return
    }
    const d = await res.json()
    setState(d.favorite ? "on" : "off")
    if (d.favorite) track("favorite_add", { productId })
  }

  return (
    <button type="button" onClick={toggle} aria-pressed={state === "on"} className={`flex min-h-10 items-center gap-2 text-sm ${className}`}>
      <Heart className={`h-5 w-5 ${state === "on" ? "fill-signal text-signal" : ""}`} aria-hidden="true" />
      {state === "on" ? "En favoritos" : "Guardar"}
    </button>
  )
}
