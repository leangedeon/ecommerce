"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { Loader2, Lock } from "lucide-react"
import type { ShippingOption } from "@/lib/types"
import { useCart } from "@/components/store/cart/cart-context"
import { useQuote, type Problem } from "@/components/store/cart/use-quote"
import { Problems } from "@/components/store/cart/cart-view"
import { ButtonLink, buttonBase } from "@/components/store/ui"
import { PROVINCES } from "@/lib/contact"
import { readAttribution, track } from "@/lib/analytics"
import { cn, formatPrice } from "@/lib/utils"

const input = "mt-1.5 h-12 w-full rounded-brand bg-paper px-3 text-base outline-none ring-1 ring-line focus:ring-2 focus:ring-signal aria-[invalid=true]:ring-danger"

function Text({ label, name, value, onChange, error, optional, className, ...rest }: { label: string; name: string; value: string; onChange: (v: string) => void; error?: string; optional?: boolean; className?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "name">) {
  return (
    <label className={cn("block text-sm font-medium", className)}>
      {label} {optional && <span className="font-normal text-muted">(opcional)</span>}
      <input name={name} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error || undefined} aria-describedby={error ? `${name}-error` : undefined} className={input} {...rest} />
      {error && <span id={`${name}-error`} className="mt-1 block text-sm text-danger">{error}</span>}
    </label>
  )
}

type Data = { name: string; email: string; phone: string; dni: string; street: string; city: string; province: string; postalCode: string; notes: string }

export function CheckoutForm({
  options,
  freeShippingFrom,
  payOnline,
  defaults,
  loggedIn,
  accounts,
}: {
  options: ShippingOption[]
  freeShippingFrom: number | null
  payOnline: boolean
  defaults: { name: string; email: string; phone: string }
  loggedIn: boolean
  accounts: boolean
}) {
  const router = useRouter()
  const cart = useCart()
  const { problems, checking } = useQuote()
  const [d, setD] = useState<Data>({ ...defaults, dni: "", street: "", city: "", province: "", postalCode: "", notes: "" })
  const [shippingId, setShippingId] = useState(options[0]?.id ?? "")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverProblems, setServerProblems] = useState<Problem[]>([])
  const [error, setError] = useState("")
  const [sending, setSending] = useState(false)
  const tracked = useRef(false)
  const set = (k: keyof Data) => (v: string) => setD((x) => ({ ...x, [k]: v }))

  const option = options.find((o) => o.id === shippingId) ?? options[0]
  const freeApplies = !!freeShippingFrom && cart.subtotal >= freeShippingFrom && option?.needsAddress
  const shipping = option ? (freeApplies ? 0 : option.price) : 0
  const total = cart.subtotal + shipping

  useEffect(() => {
    if (cart.ready && cart.items.length && !tracked.current) {
      tracked.current = true
      track("begin_checkout", { value: cart.subtotal, currency: "ARS" })
    }
  }, [cart.ready, cart.items.length, cart.subtotal])

  if (!cart.ready) return <div className="mt-8 h-64 animate-pulse rounded-brand bg-surface ring-1 ring-line" />
  if (!cart.items.length && !sending)
    return (
      <div className="mt-8 rounded-brand bg-surface p-8 text-center ring-1 ring-line">
        <Problems items={problems} />
        <p className="text-lg font-semibold">Tu carrito está vacío</p>
        <ButtonLink href="/productos" className="mt-5">Ver productos</ButtonLink>
      </div>
    )

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (d.name.trim().length < 2) errs.name = "Ingresá tu nombre."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) errs.email = "Ingresá un email válido."
    if (d.phone.replace(/\D/g, "").length < 8) errs.phone = "Ingresá un teléfono con código de área."
    if (option?.needsAddress) {
      if (!d.street.trim()) errs.street = "Ingresá la dirección."
      if (!d.city.trim()) errs.city = "Ingresá la localidad."
      if (!d.province) errs.province = "Elegí la provincia."
    }
    setErrors(errs)
    setError("")
    if (Object.keys(errs).length) {
      document.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus()
      return
    }
    setSending(true)
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cart: cart.items.map((i) => ({ productId: i.productId, qty: i.qty })),
          customer: { name: d.name, email: d.email, phone: d.phone, dni: d.dni },
          shippingId: option?.id,
          needsAddress: !!option?.needsAddress,
          address: { street: d.street, city: d.city, province: d.province, postalCode: d.postalCode },
          notes: d.notes,
          attribution: readAttribution(),
        }),
      })
      const res = await r.json().catch(() => ({}))
      if (r.status === 422 && res.errors) {
        setErrors(res.errors)
        setSending(false)
        return
      }
      if (!r.ok) {
        setServerProblems(res.problems ?? [])
        setError(res.error ?? "No pudimos registrar el pedido. Probá de nuevo.")
        setSending(false)
        return
      }
      track("purchase", { value: res.total, currency: "ARS", transaction_id: String(res.number) })
      cart.clear()
      if (/^https?:\/\//.test(res.redirect)) window.location.assign(res.redirect)
      else router.push(res.redirect)
    } catch {
      setError("No pudimos conectarnos. Revisá tu conexión y probá de nuevo.")
      setSending(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px] [&>*]:min-w-0">
      <div className="space-y-6">
        <Problems items={[...problems, ...serverProblems]} />

        <fieldset className="rounded-brand bg-surface p-5 ring-1 ring-line md:p-7">
          <legend className="sr-only">Tus datos</legend>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-bold">Tus datos</h2>
            {accounts && !loggedIn && (
              <Link href="/cuenta/ingresar?next=/checkout" className="text-sm font-medium text-signal-strong underline-offset-4 hover:underline">¿Tenés cuenta? Ingresá</Link>
            )}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Text label="Nombre y apellido" name="name" value={d.name} onChange={set("name")} error={errors.name} autoComplete="name" required className="sm:col-span-2" />
            <Text label="Email" name="email" type="email" value={d.email} onChange={set("email")} error={errors.email} autoComplete="email" inputMode="email" required />
            <Text label="Teléfono / WhatsApp" name="phone" type="tel" value={d.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" inputMode="tel" placeholder="11 2345 6789" required />
            <Text label="DNI o CUIT" name="dni" value={d.dni} onChange={set("dni")} optional inputMode="numeric" />
          </div>
        </fieldset>

        <fieldset className="rounded-brand bg-surface p-5 ring-1 ring-line md:p-7">
          <legend className="font-display text-2xl font-bold">Entrega</legend>
          <div className="mt-5 space-y-3">
            {options.map((o) => {
              const free = !!freeShippingFrom && cart.subtotal >= freeShippingFrom && o.needsAddress
              return (
                <label key={o.id} className={cn("flex cursor-pointer items-start gap-3 rounded-brand p-4 ring-1", shippingId === o.id ? "bg-signal-soft ring-2 ring-signal" : "ring-line hover:ring-text/30")}>
                  <input type="radio" name="shipping" value={o.id} checked={shippingId === o.id} onChange={() => setShippingId(o.id)} className="mt-1 h-4 w-4 accent-[var(--signal-strong)]" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{o.label}</span>
                    {o.description && <span className="block text-sm text-muted">{o.description}</span>}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">{o.price > 0 && !free ? formatPrice(o.price) : o.id === "coordinar" ? "A coordinar" : "Sin cargo"}</span>
                </label>
              )
            })}
            {freeShippingFrom && cart.subtotal < freeShippingFrom && options.some((o) => o.needsAddress && o.price > 0) && (
              <p className="text-sm text-muted">Te faltan {formatPrice(freeShippingFrom - cart.subtotal)} para el envío gratis.</p>
            )}
          </div>

          {(option?.needsAddress || option?.id === "coordinar") && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Text label="Dirección" name="street" value={d.street} onChange={set("street")} error={errors.street} autoComplete="street-address" placeholder="Calle, número, piso y depto." optional={!option.needsAddress} className="sm:col-span-2" />
              <Text label="Localidad" name="city" value={d.city} onChange={set("city")} error={errors.city} autoComplete="address-level2" optional={!option.needsAddress} />
              <label className="block text-sm font-medium">
                Provincia {!option.needsAddress && <span className="font-normal text-muted">(opcional)</span>}
                <select name="province" value={d.province} onChange={(e) => set("province")(e.target.value)} aria-invalid={!!errors.province || undefined} className={input} autoComplete="address-level1">
                  <option value="">Elegí…</option>
                  {PROVINCES.map((p) => <option key={p}>{p}</option>)}
                </select>
                {errors.province && <span className="mt-1 block text-sm text-danger">{errors.province}</span>}
              </label>
              <Text label="Código postal" name="postalCode" value={d.postalCode} onChange={set("postalCode")} autoComplete="postal-code" optional />
            </div>
          )}
        </fieldset>

        <fieldset className="rounded-brand bg-surface p-5 ring-1 ring-line md:p-7">
          <legend className="sr-only">Comentarios</legend>
          <label className="block text-sm font-medium">
            Comentarios <span className="font-normal text-muted">(opcional)</span>
            <textarea name="notes" value={d.notes} onChange={(e) => set("notes")(e.target.value)} rows={3} placeholder="Horario de entrega, factura A, etc." className={cn(input, "h-auto py-3")} />
          </label>
        </fieldset>
      </div>

      <aside className="h-fit rounded-brand bg-surface p-5 ring-1 ring-line lg:sticky lg:top-24">
        <h2 className="font-display text-2xl font-bold">Resumen</h2>
        <ul className="mt-4 divide-y divide-line">
          {cart.items.map((i) => (
            <li key={i.productId} className="flex items-center gap-3 py-3">
              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-brand bg-paper">
                {i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}
                <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-bl-brand bg-ink px-1 text-[11px] font-bold text-on-ink">{i.qty}</span>
              </span>
              <span className="min-w-0 flex-1 truncate text-sm">{i.name}</span>
              <span className="shrink-0 text-sm font-semibold tabular-nums">{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-2 space-y-1.5 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{formatPrice(cart.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Entrega</dt><dd className="tabular-nums">{shipping > 0 ? formatPrice(shipping) : option?.id === "coordinar" ? "A coordinar" : "Sin cargo"}</dd></div>
          <div className="flex items-baseline justify-between pt-2"><dt className="font-semibold">Total</dt><dd className="font-display text-3xl font-bold tabular-nums">{formatPrice(total)}</dd></div>
        </dl>
        {error && <p role="alert" className="mt-4 rounded-brand bg-danger/10 p-3 text-sm font-medium text-danger">{error}</p>}
        <button type="submit" disabled={sending || checking} className={cn(buttonBase, "mt-5 w-full bg-signal text-signal-ink")}>
          {sending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : payOnline ? <Lock className="h-4 w-4" aria-hidden="true" /> : null}
          {payOnline ? "Pagar con Mercado Pago" : "Confirmar pedido"}
        </button>
        <p className="mt-3 text-center text-xs text-muted">
          {payOnline ? "Te llevamos a Mercado Pago para pagar con tarjeta, dinero en cuenta o efectivo." : "No se cobra nada ahora: la tienda te contacta para coordinar el pago."}
        </p>
      </aside>
    </form>
  )
}
