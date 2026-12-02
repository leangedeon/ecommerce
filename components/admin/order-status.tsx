"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { updateOrderStatus } from "@/lib/actions/store-admin"
import { orderStatusLabel } from "@/lib/checkout"

/** Cambia el estado del pedido. El comprador recibe un email con el cambio. */
export function OrderStatusSelect({ id, status, large }: { id: string; status: string; large?: boolean }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState("")
  return (
    <div className="flex flex-col items-end gap-1">
      <select
        value={status}
        disabled={pending}
        aria-label="Estado del pedido"
        onChange={(e) => {
          const next = e.target.value
          if (next === "cancelled" && !confirm("¿Cancelar el pedido? Le avisamos al comprador por email.")) return
          setError("")
          start(async () => {
            const r = await updateOrderStatus(id, next)
            if (!r.ok) setError(r.error)
            router.refresh()
          })
        }}
        className={`rounded-lg bg-white px-2 font-medium ring-1 ring-zinc-300 ${large ? "h-11 text-sm" : "h-9 text-sm"}`}
      >
        {Object.entries(orderStatusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  )
}
