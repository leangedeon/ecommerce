import { notFound } from "next/navigation"
import { storeFromParams, type HostParams } from "@/lib/page"
import { sellsOnline } from "@/lib/checkout"
import { CartView } from "@/components/store/cart/cart-view"

export const metadata = { title: "Carrito", robots: { index: false, follow: true } }

export default async function CartPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  if (!sellsOnline(store.salesMode)) notFound()
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-14">
      <h1 className="font-display text-4xl font-bold md:text-5xl">Tu carrito</h1>
      <CartView />
    </div>
  )
}
