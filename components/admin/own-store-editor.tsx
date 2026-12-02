"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import type { Branding, Contact, Content, SalesMode, Seo, Store } from "@/lib/types"
import { saveOwnStoreBasics, saveOwnStoreSection } from "@/lib/actions/store-admin"
import { cn } from "@/lib/utils"
import { BrandingTab } from "@/components/admin/store-editor/branding"
import { ContactTab } from "@/components/admin/store-editor/contact"
import { ContentTab } from "@/components/admin/store-editor/content"
import { SeoTab } from "@/components/admin/store-editor/seo"
import { salesModes } from "@/components/admin/store-editor/modules"
import { Card, SaveBar, TextField } from "@/components/admin/ui"

const tabs = [
  { id: "general", label: "General" },
  { id: "marca", label: "Marca y diseño" },
  { id: "contacto", label: "Contacto y WhatsApp" },
  { id: "contenido", label: "Portada y textos" },
  { id: "seo", label: "Google y medición" },
] as const
type TabId = (typeof tabs)[number]["id"]

/**
 * Configuración de la tienda para su dueño (alta autogestionada). Reusa las
 * pestañas del superadmin; lo que el plan no incluye aparece con candado.
 */
export function OwnStoreEditor({ store, rawBranding, rawContent }: { store: Store; rawBranding: Branding; rawContent: Content }) {
  const router = useRouter()
  const [tab, setTab] = useState<TabId>("general")
  const [name, setName] = useState(store.name)
  const [salesMode, setSalesMode] = useState<SalesMode>(store.salesMode)
  const [branding, setBranding] = useState<Branding>(rawBranding)
  const [contact, setContact] = useState<Contact>(store.contact)
  const [content, setContent] = useState<Content>(rawContent)
  const [seo, setSeo] = useState<Seo>({ ...store.seo, titleTemplate: store.seo.titleTemplate.replace(store.name, "{name}") })
  const [dirty, setDirty] = useState<Set<TabId>>(new Set())
  const [saving, start] = useTransition()
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})

  const touch = <T,>(setter: (v: T) => void, id: TabId) => (v: T) => {
    setter(v)
    setDirty((d) => new Set(d).add(id))
    setMsg({})
  }

  const save = () =>
    start(async () => {
      const r =
        tab === "general"
          ? await saveOwnStoreBasics({ name, salesMode })
          : tab === "marca"
            ? await saveOwnStoreSection("branding", branding)
            : tab === "contacto"
              ? await saveOwnStoreSection("contact", contact)
              : tab === "contenido"
                ? await saveOwnStoreSection("content", content)
                : await saveOwnStoreSection("seo", seo)
      if (!r.ok) return setMsg({ error: r.error })
      setDirty((d) => {
        const n = new Set(d)
        n.delete(tab)
        return n
      })
      setMsg({ ok: "Guardado. Tu tienda ya se actualizó." })
      router.refresh()
    })

  return (
    <div>
      <nav aria-label="Secciones" className="-mx-4 mb-6 flex gap-1 overflow-x-auto border-b border-zinc-200 px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id)
              setMsg({})
            }}
            aria-current={tab === t.id ? "page" : undefined}
            className={cn("relative flex h-11 shrink-0 items-center gap-1.5 px-3 text-sm font-medium", tab === t.id ? "text-zinc-900 after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:bg-zinc-900" : "text-zinc-500 hover:text-zinc-800")}
          >
            {t.label}
            {dirty.has(t.id) && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-label="sin guardar" />}
          </button>
        ))}
      </nav>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        {tab === "general" && (
          <div className="space-y-6">
            <Card title="Tu tienda">
              <TextField label="Nombre de la tienda" value={name} onChange={touch(setName, "general")} maxLength={80} required />
              <p className="mt-2 text-sm text-zinc-500">
                Dirección: <b>{store.url.replace(/^https?:\/\//, "")}</b>. ¿Querés usar tu propio dominio (tunegocio.com.ar)? Escribinos y lo conectamos.
              </p>
            </Card>
            <Card title="Cómo vendés" description="Podés cambiarlo cuando quieras.">
              <div className="grid gap-3 md:grid-cols-3">
                {salesModes.map((m) => (
                  <label key={m.id} className={cn("relative flex cursor-pointer flex-col rounded-xl p-4 ring-1", salesMode === m.id ? "bg-zinc-900 text-white ring-zinc-900" : "bg-white ring-zinc-200 hover:ring-zinc-400")}>
                    <input type="radio" name="salesMode" className="sr-only" checked={salesMode === m.id} onChange={() => touch(setSalesMode, "general")(m.id)} />
                    <span className="font-semibold">{m.title}</span>
                    <span className={cn("mt-1 text-sm", salesMode === m.id ? "text-white/70" : "text-zinc-500")}>{m.text}</span>
                  </label>
                ))}
              </div>
              {salesMode !== "catalog" && <p className="mt-3 text-sm text-zinc-600">Después configurá envíos, stock {salesMode === "mercadopago" && "y tu cuenta de Mercado Pago "}en <b>Cobros y envíos</b>.</p>}
            </Card>
          </div>
        )}
        {tab === "marca" && <BrandingTab value={branding} onChange={touch(setBranding, "marca")} storeId={store.id} storeName={name} plan={store.plan} />}
        {tab === "contacto" && <ContactTab value={contact} onChange={touch(setContact, "contacto")} />}
        {tab === "contenido" && <ContentTab value={content} onChange={touch(setContent, "contenido")} storeId={store.id} plan={store.plan} />}
        {tab === "seo" && <SeoTab value={seo} onChange={touch(setSeo, "seo")} storeId={store.id} store={store} />}
        <SaveBar saving={saving} message={msg.ok} error={msg.error} />
      </form>
    </div>
  )
}
