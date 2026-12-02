"use client"

import { createContext, useContext } from "react"
import type { Store } from "@/lib/types"

/** La tienda actual para los componentes de cliente (header, WhatsApp, cookies…). */
const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ store, children }: { store: Store; children: React.ReactNode }) {
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const s = useContext(StoreContext)
  if (!s) throw new Error("useStore fuera de StoreProvider")
  return s
}
