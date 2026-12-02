"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { useStore } from "@/components/store/store-context"

/**
 * Carrito del comprador. Vive en el navegador (localStorage, por tienda): los
 * precios guardados son solo para mostrar; el servidor siempre recalcula.
 */
export type CartItem = { productId: string; slug: string; name: string; image: string; price: number; qty: number; max: number }

type Cart = {
  items: CartItem[]
  ready: boolean
  count: number
  subtotal: number
  add: (item: Omit<CartItem, "qty">, qty?: number) => void
  setQty: (productId: string, qty: number) => void
  remove: (productId: string) => void
  replace: (items: CartItem[]) => void
  clear: () => void
}

const CartContext = createContext<Cart | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const store = useStore()
  const key = `ec-cart:${store.id}`
  const [items, setItems] = useState<CartItem[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(key) ?? "[]")
      if (Array.isArray(raw)) setItems(raw.filter((i) => i && typeof i.productId === "string" && i.qty > 0))
    } catch {}
    setReady(true)
    // Sincroniza entre pestañas.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return
      try {
        setItems(JSON.parse(e.newValue ?? "[]"))
      } catch {}
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [key])

  const persist = useCallback(
    (next: CartItem[]) => {
      setItems(next)
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {}
    },
    [key],
  )

  const value = useMemo<Cart>(() => {
    const clamp = (q: number, max: number) => Math.max(1, Math.min(Math.floor(q) || 1, max || 999))
    return {
      items,
      ready,
      count: items.reduce((a, i) => a + i.qty, 0),
      subtotal: items.reduce((a, i) => a + i.price * i.qty, 0),
      add: (item, qty = 1) => {
        const prev = items.find((i) => i.productId === item.productId)
        persist(prev ? items.map((i) => (i.productId === item.productId ? { ...i, ...item, qty: clamp(i.qty + qty, item.max) } : i)) : [...items, { ...item, qty: clamp(qty, item.max) }])
      },
      setQty: (id, qty) => persist(items.map((i) => (i.productId === id ? { ...i, qty: clamp(qty, i.max) } : i))),
      remove: (id) => persist(items.filter((i) => i.productId !== id)),
      replace: persist,
      clear: () => persist([]),
    }
  }, [items, ready, persist])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const c = useContext(CartContext)
  if (!c) throw new Error("useCart fuera de CartProvider")
  return c
}

/** Para componentes que pueden estar fuera del carrito (tienda en modo catálogo). */
export const useOptionalCart = () => useContext(CartContext)
