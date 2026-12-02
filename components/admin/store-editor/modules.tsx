"use client"

import type { SalesMode, StoreModules } from "@/lib/types"
import { Badge, Card, Toggle } from "@/components/admin/ui"
import { cn } from "@/lib/utils"

export const salesModes: { id: SalesMode; title: string; text: string; ready: boolean }[] = [
  { id: "catalog", title: "Catálogo + WhatsApp", text: "Precios de referencia y consulta por WhatsApp o formulario. Las ventas se cierran por chat.", ready: true },
  { id: "cart", title: "Carrito + pedido", text: "El comprador arma el carrito y envía el pedido; se gestiona desde el panel. Sin pago online.", ready: true },
  { id: "mercadopago", title: "Carrito + Mercado Pago", text: "Checkout completo con pago online. La tienda conecta su propia cuenta de Mercado Pago desde su panel.", ready: true },
]

export const moduleList: { key: keyof StoreModules; label: string; description: string }[] = [
  { key: "search", label: "Buscador (⌘K)", description: "Búsqueda instantánea en el header y en la portada." },
  { key: "whatsappWidget", label: "Botón flotante de WhatsApp", description: "Chat con áreas y mensaje armado según la página." },
  { key: "compare", label: "Comparador", description: "Hasta 3 productos lado a lado. Ideal para productos técnicos." },
  { key: "finance", label: "Simulador de financiación", description: "Cuota estimada en la home y en cada ficha con precio." },
  { key: "brands", label: "Marcas", description: "Página por marca, filtro y cinta en la home." },
  { key: "faq", label: "Preguntas frecuentes", description: "Página propia y resultado enriquecido en Google." },
  { key: "guides", label: "Guías y blog", description: "Contenido para posicionar en Google y en buscadores con IA." },
  { key: "accounts", label: "Cuentas de comprador", description: "Registro, login, favoritos e historial de consultas." },
  { key: "favorites", label: "Favoritos", description: "Requiere cuentas de comprador." },
  { key: "consentBanner", label: "Banner de cookies", description: "Consent Mode v2. Apagado, la medición carga sin preguntar." },
]

export function ModulesTab({ modules, onModules, salesMode, onSalesMode }: { modules: StoreModules; onModules: (m: StoreModules) => void; salesMode: SalesMode; onSalesMode: (m: SalesMode) => void }) {
  return (
    <div className="space-y-6">
      <Card title="Modo de venta">
        <div className="grid gap-3 md:grid-cols-3">
          {salesModes.map((m) => (
            <label key={m.id} className={cn("relative flex cursor-pointer flex-col rounded-xl p-4 ring-1", salesMode === m.id ? "bg-zinc-900 text-white ring-zinc-900" : "bg-white ring-zinc-200 hover:ring-zinc-400", !m.ready && "cursor-not-allowed opacity-60")}>
              <input type="radio" name="salesMode" className="sr-only" checked={salesMode === m.id} disabled={!m.ready} onChange={() => onSalesMode(m.id)} />
              <span className="flex items-center justify-between gap-2 font-semibold">
                {m.title}
                {!m.ready && <Badge tone="amber">Próximamente</Badge>}
              </span>
              <span className={cn("mt-1 text-sm", salesMode === m.id ? "text-white/70" : "text-zinc-500")}>{m.text}</span>
            </label>
          ))}
        </div>
        {salesMode !== "catalog" && (
          <p className="mt-4 rounded-lg bg-zinc-50 p-3 text-sm text-zinc-600 ring-1 ring-zinc-200">
            La tienda configura desde su panel (<b>Cobros y envíos</b>) las opciones de entrega, qué pasa con los precios en USD, el control de stock
            {salesMode === "mercadopago" && <> y <b>sus propias credenciales de Mercado Pago</b>. Hasta que las conecte, los pedidos entran sin pago online</>}.
          </p>
        )}
      </Card>
      <Card title="Módulos" description="Activalos según el rubro y el plan del cliente.">
        <div className="divide-y divide-zinc-100">
          {moduleList.map((m) => (
            <Toggle key={m.key} label={m.label} description={m.description} checked={modules[m.key]} disabled={m.key === "favorites" && !modules.accounts} onChange={(v) => onModules({ ...modules, [m.key]: v })} />
          ))}
        </div>
      </Card>
    </div>
  )
}
