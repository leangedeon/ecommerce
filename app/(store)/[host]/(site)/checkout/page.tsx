import { notFound } from "next/navigation"
import { storeFromParams, type HostParams } from "@/lib/page"
import { getCustomer } from "@/lib/auth"
import { db, T } from "@/lib/db"
import { sellsOnline, shippingOptions } from "@/lib/checkout"
import { CheckoutForm } from "@/components/store/cart/checkout-form"

export const dynamic = "force-dynamic"
export const metadata = { title: "Finalizar compra", robots: { index: false, follow: false } }

export default async function CheckoutPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  if (!sellsOnline(store.salesMode)) notFound()
  const session = store.modules.accounts ? await getCustomer(store.id) : null
  let phone = ""
  if (session) {
    const { data } = await db().from(T.users).select("phone").eq("id", session.userId).maybeSingle()
    phone = (data as { phone?: string } | null)?.phone ?? ""
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-14">
      <h1 className="font-display text-4xl font-bold md:text-5xl">Finalizar compra</h1>
      <CheckoutForm
        options={shippingOptions(store.checkout)}
        freeShippingFrom={store.checkout.freeShippingFrom}
        payOnline={store.salesMode === "mercadopago" && store.mpReady}
        defaults={{ name: session?.name ?? "", email: session?.email ?? "", phone }}
        loggedIn={!!session}
        accounts={store.modules.accounts}
      />
    </div>
  )
}
