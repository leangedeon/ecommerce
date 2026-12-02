"use client"

import Image from "next/image"
import Link from "next/link"
import { AlertTriangle, ShoppingCart, Trash2 } from "lucide-react"
import { useCart } from "@/components/store/cart/cart-context"
import { useQuote, type Problem } from "@/components/store/cart/use-quote"
import { QtyStepper } from "@/components/store/cart/add-to-cart"
import { ButtonLink } from "@/components/store/ui"
import { formatPrice } from "@/lib/utils"

export function Problems({ items }: { items: Problem[] }) {
  if (!items.length) return null
  return (
    <div role="alert" className="mt-6 rounded-brand bg-signal-soft p-4 text-sm text-text ring-1 ring-signal/30">
      <p className="flex items-center gap-2 font-semibold">
        <AlertTriangle className="h-4 w-4 text-signal-strong" aria-hidden="true" /> Actualizamos tu carrito
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        {items.map((p) => (
          <li key={p.productId}>
            <b>{p.name}</b>: {p.reason}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function CartView() {
  const cart = useCart()
  const { problems, checking } = useQuote()

  if (!cart.ready) return <div className="mt-8 h-40 animate-pulse rounded-brand bg-surface ring-1 ring-line" />

  if (!cart.items.length)
    return (
      <>
        <Problems items={problems} />
        <div className="mt-8 flex flex-col items-center rounded-brand bg-surface px-6 py-16 text-center ring-1 ring-line">
          <ShoppingCart className="h-10 w-10 text-muted" aria-hidden="true" />
          <p className="mt-4 text-lg font-semibold">Tu carrito está vacío</p>
          <p className="mt-1 text-muted">Agregá productos desde el catálogo.</p>
          <ButtonLink href="/productos" className="mt-6">Ver productos</ButtonLink>
        </div>
      </>
    )

  return (
    <>
      <Problems items={problems} />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px] [&>*]:min-w-0">
        <ul className="divide-y divide-line overflow-hidden rounded-brand bg-surface ring-1 ring-line">
          {cart.items.map((i) => (
            <li key={i.productId} className="flex gap-4 p-4 md:p-5">
              <Link href={`/productos/${i.slug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-brand bg-paper md:h-24 md:w-24" tabIndex={-1} aria-hidden="true">
                {i.image && <Image src={i.image} alt="" fill sizes="96px" className="object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/productos/${i.slug}`} className="font-semibold leading-snug hover:underline">{i.name}</Link>
                  <button type="button" onClick={() => cart.remove(i.productId)} aria-label={`Quitar ${i.name}`} className="-m-2 grid h-10 w-10 shrink-0 place-items-center text-muted hover:text-danger">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="text-sm text-muted">{formatPrice(i.price)} c/u</p>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                  <QtyStepper size="sm" value={i.qty} max={i.max} onChange={(v) => cart.setQty(i.productId, v)} />
                  <span className="font-display text-lg font-bold tabular-nums">{formatPrice(i.price * i.qty)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="h-fit rounded-brand bg-surface p-5 ring-1 ring-line lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between">
            <span className="text-muted">Subtotal</span>
            <span className="font-display text-2xl font-bold tabular-nums">{formatPrice(cart.subtotal)}</span>
          </div>
          <p className="mt-1 text-xs text-muted">La entrega se elige en el próximo paso.</p>
          <ButtonLink href="/checkout" className={`mt-5 w-full ${checking ? "pointer-events-none opacity-60" : ""}`}>
            Finalizar compra
          </ButtonLink>
          <Link href="/productos" className="mt-3 block text-center text-sm font-medium text-muted hover:text-text">Seguir comprando</Link>
        </aside>
      </div>
    </>
  )
}
