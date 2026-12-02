"use client"

import Link from "next/link"
import { ShoppingCart } from "lucide-react"
import { useOptionalCart } from "@/components/store/cart/cart-context"

export function CartButton() {
  const cart = useOptionalCart()
  if (!cart) return null
  const n = cart.ready ? cart.count : 0
  return (
    <Link href="/carrito" aria-label={n ? `Carrito: ${n} ${n === 1 ? "producto" : "productos"}` : "Carrito"} className="relative grid h-10 w-10 place-items-center rounded-brand text-on-ink/80 hover:bg-on-ink/5 hover:text-on-ink">
      <ShoppingCart className="h-5 w-5" aria-hidden="true" />
      {n > 0 && (
        <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-signal px-1 text-[11px] font-bold tabular-nums text-signal-ink">
          {n > 99 ? "99+" : n}
        </span>
      )}
    </Link>
  )
}
