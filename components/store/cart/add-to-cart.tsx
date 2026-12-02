"use client"

import Link from "next/link"
import { useState } from "react"
import { Check, Minus, Plus, ShoppingCart } from "lucide-react"
import { useCart, type CartItem } from "@/components/store/cart/cart-context"
import { buttonBase } from "@/components/store/ui"
import { track } from "@/lib/analytics"
import { cn } from "@/lib/utils"

export function QtyStepper({ value, max, onChange, size = "md", onDark }: { value: number; max: number; onChange: (v: number) => void; size?: "sm" | "md"; onDark?: boolean }) {
  const h = size === "sm" ? "h-9 w-9" : "h-12 w-11"
  return (
    <div className={cn("inline-flex items-center rounded-brand ring-1", onDark ? "ring-on-ink/20" : "ring-line")}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Restar uno" className={cn("grid place-items-center disabled:opacity-30", h)}>
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <input
        value={value}
        inputMode="numeric"
        aria-label="Cantidad"
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "")) || 1)}
        className={cn("w-10 bg-transparent text-center font-semibold tabular-nums outline-none", size === "sm" ? "text-sm" : "text-base")}
      />
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Sumar uno" className={cn("grid place-items-center disabled:opacity-30", h)}>
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

/** Cantidad + "Agregar al carrito" en la ficha del producto. */
export function AddToCart({ item, className }: { item: Omit<CartItem, "qty">; className?: string }) {
  const cart = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const inCart = cart.items.find((i) => i.productId === item.productId)?.qty ?? 0
  const room = Math.max(0, item.max - inCart)

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex gap-3">
        <QtyStepper value={Math.min(qty, Math.max(room, 1))} max={Math.max(room, 1)} onChange={(v) => setQty(Math.max(1, Math.min(v, Math.max(room, 1))))} onDark />
        <button
          type="button"
          disabled={room < 1}
          onClick={() => {
            cart.add(item, qty)
            track("add_to_cart", { value: item.price * qty, currency: "ARS", productId: item.productId, item_name: item.name })
            setAdded(true)
            setQty(1)
          }}
          className={cn(buttonBase, "flex-1 bg-signal text-signal-ink")}
        >
          {added ? <Check className="h-5 w-5" aria-hidden="true" /> : <ShoppingCart className="h-5 w-5" aria-hidden="true" />}
          {room < 1 ? "Ya tenés todo el stock en el carrito" : added ? "Agregado" : "Agregar al carrito"}
        </button>
      </div>
      {added && (
        <p role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-brand bg-on-ink/[0.06] px-4 py-3 text-sm">
          <span>{inCart} en tu carrito</span>
          <Link href="/carrito" className="font-semibold text-signal underline-offset-4 hover:underline">Ver carrito y finalizar →</Link>
        </p>
      )}
      {item.max < 999 && item.max <= 10 && <p className="text-xs text-on-ink/60">Quedan {item.max} {item.max === 1 ? "unidad" : "unidades"}.</p>}
    </div>
  )
}
