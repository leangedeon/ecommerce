"use client"

import { useEffect, useRef, useState } from "react"
import { useCart, type CartItem } from "@/components/store/cart/cart-context"

export type Problem = { productId: string; name: string; reason: string }
type QuoteLine = { productId: string; slug: string; name: string; image: string; unitPrice: number; qty: number; maxQty: number }

/**
 * Pide al servidor precios y stock actuales del carrito y lo corrige: saca lo
 * que ya no se puede comprar y ajusta cantidades. Devuelve los avisos.
 */
export function useQuote() {
  const cart = useCart()
  const [problems, setProblems] = useState<Problem[]>([])
  const [checking, setChecking] = useState(true)
  const signature = cart.items.map((i) => `${i.productId}:${i.qty}`).join(",")
  const last = useRef("")

  useEffect(() => {
    if (!cart.ready) return
    if (!cart.items.length) {
      setChecking(false)
      return
    }
    if (signature === last.current) return
    const ctrl = new AbortController()
    const t = setTimeout(async () => {
      setChecking(true)
      try {
        const r = await fetch("/api/checkout", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ quote: true, cart: cart.items.map((i) => ({ productId: i.productId, qty: i.qty })) }),
          signal: ctrl.signal,
        })
        if (!r.ok) return
        const q = (await r.json()) as { lines: QuoteLine[]; problems: Problem[] }
        const next: CartItem[] = q.lines.map((l) => ({ productId: l.productId, slug: l.slug, name: l.name, image: l.image, price: l.unitPrice, qty: l.qty, max: l.maxQty }))
        last.current = next.map((i) => `${i.productId}:${i.qty}`).join(",")
        const changed = JSON.stringify(next) !== JSON.stringify(cart.items)
        if (changed) cart.replace(next)
        setProblems(q.problems)
      } catch {
      } finally {
        if (!ctrl.signal.aborted) setChecking(false)
      }
    }, 250)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart.ready, signature])

  return { problems, checking, dismiss: () => setProblems([]) }
}
