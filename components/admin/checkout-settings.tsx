"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { CheckCircle2, Plus, Trash2 } from "lucide-react"
import type { CheckoutSettings, PaymentSettings, SalesMode, ShippingOption } from "@/lib/types"
import { removeMpCredentials, saveCheckoutSettings, saveMpCredentials } from "@/lib/actions/store-admin"
import { Badge, Button, Card, Field, Input, SaveBar, TextField, Toggle } from "@/components/admin/ui"
import { planAllowsSales, planForSales } from "@/lib/plans"
import { cn } from "@/lib/utils"

type MpState = { connected: boolean; account: PaymentSettings["mpAccount"]; publicKey: string; hasSecret: boolean; updatedAt: string }

const num = (v: string) => (v.trim() === "" ? null : Number(v.replace(/\./g, "").replace(",", ".")))

export function CheckoutSettingsForm({ initial, salesMode, plan, mp, webhookUrl }: { initial: CheckoutSettings; salesMode: SalesMode; plan: string; mp: MpState; webhookUrl: string }) {
  const router = useRouter()
  const [c, setC] = useState(initial)
  const [saving, start] = useTransition()
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})
  const set = <K extends keyof CheckoutSettings>(k: K, v: CheckoutSettings[K]) => {
    setC({ ...c, [k]: v })
    setMsg({})
  }
  const setOpt = (i: number, patch: Partial<ShippingOption>) => set("shippingOptions", c.shippingOptions.map((o, j) => (j === i ? { ...o, ...patch } : o)))

  return (
    <div className="space-y-6">
      <MercadoPagoCard mp={mp} salesMode={salesMode} plan={plan} webhookUrl={webhookUrl} />

      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault()
          start(async () => {
            const r = await saveCheckoutSettings(c)
            setMsg(r.ok ? { ok: "Guardado. El sitio ya se actualizó." } : { error: r.error })
            if (r.ok) router.refresh()
          })
        }}
      >
        <Card title="Entrega" description="Qué opciones ve el comprador al finalizar la compra.">
          <div className="grid gap-3 sm:grid-cols-2">
            {([
              ["options", "Opciones con precio", "Retiro, envío por zona, etc. El costo se suma al total."],
              ["coordinate", "A coordinar", "No se cobra envío en la web: lo arreglás con el cliente después."],
            ] as const).map(([id, title, text]) => (
              <label key={id} className={cn("flex cursor-pointer flex-col rounded-xl p-4 ring-1", c.shippingMode === id ? "bg-zinc-900 text-white ring-zinc-900" : "bg-white ring-zinc-200 hover:ring-zinc-400")}>
                <input type="radio" name="shippingMode" className="sr-only" checked={c.shippingMode === id} onChange={() => set("shippingMode", id)} />
                <span className="font-semibold">{title}</span>
                <span className={cn("mt-1 text-sm", c.shippingMode === id ? "text-white/70" : "text-zinc-500")}>{text}</span>
              </label>
            ))}
          </div>

          {c.shippingMode === "options" && (
            <div className="mt-5 space-y-3">
              {c.shippingOptions.map((o, i) => (
                <div key={i} className="rounded-lg bg-zinc-50 p-3 ring-1 ring-zinc-200">
                  <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
                    <TextField label="Nombre" value={o.label} onChange={(v) => setOpt(i, { label: v })} placeholder="Envío a CABA y GBA" />
                    <TextField label="Costo ($)" hint="0 = sin cargo" inputMode="numeric" value={String(o.price ?? 0)} onChange={(v) => setOpt(i, { price: num(v) ?? 0 })} />
                  </div>
                  <TextField className="mt-3" label="Detalle (opcional)" value={o.description} onChange={(v) => setOpt(i, { description: v })} placeholder="Llega en 24 a 72 h hábiles" />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <Toggle label="Pide dirección de entrega" checked={o.needsAddress} onChange={(v) => setOpt(i, { needsAddress: v })} />
                    <button type="button" onClick={() => set("shippingOptions", c.shippingOptions.filter((_, j) => j !== i))} className="flex min-h-10 items-center gap-1 text-sm font-medium text-red-600">
                      <Trash2 className="h-4 w-4" /> Quitar
                    </button>
                  </div>
                </div>
              ))}
              {c.shippingOptions.length < 10 && (
                <button type="button" onClick={() => set("shippingOptions", [...c.shippingOptions, { id: "", label: "", description: "", price: 0, needsAddress: true }])} className="flex min-h-10 items-center gap-1.5 text-sm font-semibold">
                  <Plus className="h-4 w-4" /> Agregar opción
                </button>
              )}
              <TextField
                label="Envío gratis desde ($)"
                hint="Opcional. Aplica a las opciones con dirección cuando el subtotal llega a este monto."
                inputMode="numeric"
                value={c.freeShippingFrom === null ? "" : String(c.freeShippingFrom)}
                onChange={(v) => set("freeShippingFrom", num(v))}
                className="max-w-xs"
              />
            </div>
          )}
        </Card>

        <Card title="Precios en dólares" description="Los productos con precio en USD. El carrito y Mercado Pago cobran en pesos.">
          <div className="grid gap-3 sm:grid-cols-2">
            {([
              ["consult", "Quedan para consultar", "Se ven con su precio en USD y se consultan por WhatsApp o email."],
              ["convert", "Se venden en pesos", "Se convierten con tu cotización y se pueden agregar al carrito."],
            ] as const).map(([id, title, text]) => (
              <label key={id} className={cn("flex cursor-pointer flex-col rounded-xl p-4 ring-1", c.usdPolicy === id ? "bg-zinc-900 text-white ring-zinc-900" : "bg-white ring-zinc-200 hover:ring-zinc-400")}>
                <input type="radio" name="usdPolicy" className="sr-only" checked={c.usdPolicy === id} onChange={() => set("usdPolicy", id)} />
                <span className="font-semibold">{title}</span>
                <span className={cn("mt-1 text-sm", c.usdPolicy === id ? "text-white/70" : "text-zinc-500")}>{text}</span>
              </label>
            ))}
          </div>
          {c.usdPolicy === "convert" && (
            <TextField className="mt-4 max-w-xs" label="Cotización: $ por cada USD" hint="Actualizala cuando cambie: el precio en pesos se recalcula al momento." inputMode="decimal" value={c.usdRate === null ? "" : String(c.usdRate)} onChange={(v) => set("usdRate", num(v))} placeholder="1250" />
          )}
          <p className="mt-3 text-xs text-zinc-500">Los productos sin precio publicado siempre quedan para consultar.</p>
        </Card>

        <Card title="Stock">
          <Toggle
            label="Controlar stock"
            description="No deja comprar más unidades de las cargadas en cada producto. Se descuenta al confirmar el pedido (o cuando Mercado Pago aprueba el pago) y vuelve si lo cancelás. Los productos sin cantidad cargada no se limitan."
            checked={c.manageStock}
            onChange={(v) => set("manageStock", v)}
          />
        </Card>

        <Card title="Mensaje al comprador" description="Se muestra al terminar el pedido y va en el email de confirmación.">
          <TextField label="Cómo sigue la compra" value={c.instructions} onChange={(v) => set("instructions", v)} multiline={3} placeholder="Te contactamos para coordinar el pago (transferencia o efectivo) y la entrega." />
        </Card>

        <SaveBar saving={saving} message={msg.ok} error={msg.error} />
      </form>
    </div>
  )
}

function MercadoPagoCard({ mp, salesMode, plan, webhookUrl }: { mp: MpState; salesMode: SalesMode; plan: string; webhookUrl: string }) {
  const router = useRouter()
  const [editing, setEditing] = useState(!mp.connected)
  const [token, setToken] = useState("")
  const [publicKey, setPublicKey] = useState(mp.publicKey)
  const [secret, setSecret] = useState("")
  const [pending, start] = useTransition()
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})

  return (
    <Card
      title="Mercado Pago"
      description={salesMode === "mercadopago" ? "Tus clientes pagan online y la plata va directo a tu cuenta." : planAllowsSales(plan, "mercadopago") ? "Tu tienda todavía no cobra online. Podés dejar la cuenta conectada para cuando se habilite." : `El cobro online está disponible desde el plan ${planForSales("mercadopago")}. Con tu plan actual no se aplica.`}
      actions={mp.connected ? <Badge tone={mp.account?.test ? "amber" : "green"}>{mp.account?.test ? "Conectado · modo prueba" : "Conectado"}</Badge> : <Badge tone={salesMode === "mercadopago" ? "red" : "zinc"}>Sin conectar</Badge>}
    >
      {salesMode === "mercadopago" && !mp.connected && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">Mientras no conectes tu cuenta, los pedidos entran sin pago online y los coordinás vos.</p>
      )}
      {mp.connected && !editing ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <span>
              Cuenta <b>{mp.account?.nickname}</b> {mp.account?.email && <span className="text-zinc-500">· {mp.account.email}</span>}
            </span>
          </p>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => setEditing(true)}>Cambiar credenciales</Button>
            <Button
              type="button"
              size="sm"
              variant="danger"
              loading={pending}
              onClick={() =>
                confirm("¿Desconectar Mercado Pago? Los pedidos nuevos van a entrar sin pago online.") &&
                start(async () => {
                  const r = await removeMpCredentials()
                  if (r.ok) {
                    setEditing(true)
                    router.refresh()
                  } else setMsg({ error: r.error })
                })
              }
            >
              Desconectar
            </Button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setMsg({})
            start(async () => {
              const r = await saveMpCredentials({ accessToken: token, publicKey, webhookSecret: secret })
              if (!r.ok) return setMsg({ error: r.error })
              setToken("")
              setSecret("")
              setEditing(false)
              setMsg({ ok: `Listo: conectamos la cuenta ${r.data?.nickname ?? ""}.` })
              router.refresh()
            })
          }}
          className="space-y-4"
        >
          <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-600">
            <li>Entrá a <a href="https://www.mercadopago.com.ar/developers/panel/app" target="_blank" rel="noopener" className="font-medium underline">Mercado Pago Developers → Tus integraciones</a> y creá una aplicación (Checkout Pro).</li>
            <li>En <b>Credenciales de producción</b> copiá el <b>Access token</b> y la <b>Public key</b>.</li>
            <li>Pegalos acá. Para probar sin cobrar podés usar las credenciales de prueba (empiezan con TEST-).</li>
          </ol>
          <Field label="Access token" hint="Se guarda cifrado. Nadie más lo puede ver, ni siquiera desde este panel.">
            {(id) => <Input id={id} value={token} onChange={(e) => setToken(e.target.value.trim())} placeholder="APP_USR-…" autoComplete="off" spellCheck={false} required />}
          </Field>
          <Field label="Public key (opcional)">
            {(id) => <Input id={id} value={publicKey} onChange={(e) => setPublicKey(e.target.value.trim())} placeholder="APP_USR-…" autoComplete="off" spellCheck={false} />}
          </Field>
          <details className="rounded-lg bg-zinc-50 p-3 text-sm ring-1 ring-zinc-200">
            <summary className="cursor-pointer font-medium">Avanzado: firma de notificaciones {mp.hasSecret && <span className="text-emerald-700">(cargada)</span>}</summary>
            <p className="mt-2 text-zinc-600">
              Las notificaciones se configuran solas en cada pago. Si además activás <b>Webhooks</b> en tu aplicación con esta URL, pegá la clave secreta para validar la firma:
            </p>
            <code className="mt-2 block break-all rounded bg-white p-2 text-xs ring-1 ring-zinc-200">{webhookUrl}</code>
            <Field label="Clave secreta del webhook" className="mt-3">
              {(id) => <Input id={id} value={secret} onChange={(e) => setSecret(e.target.value.trim())} autoComplete="off" spellCheck={false} placeholder={mp.hasSecret ? "Dejala vacía para mantener la actual" : ""} />}
            </Field>
          </details>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" loading={pending}>Verificar y conectar</Button>
            {mp.connected && <Button type="button" variant="secondary" onClick={() => setEditing(false)}>Cancelar</Button>}
          </div>
        </form>
      )}
      {(msg.ok || msg.error) && <p role="status" className={cn("mt-3 text-sm font-medium", msg.error ? "text-red-600" : "text-emerald-700")}>{msg.error ?? msg.ok}</p>}
    </Card>
  )
}
