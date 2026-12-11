"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import type { Branding, Contact, Content, HomeSectionId, SalesMode, Seo, Store, StoreModules, StoreStatus } from "@/lib/types"
import { saveStoreGeneral, saveStoreSection } from "@/lib/actions/platform"
import { cn } from "@/lib/utils"
import { BrandingTab } from "@/components/admin/store-editor/branding"
import { ContactTab } from "@/components/admin/store-editor/contact"
import { ContentTab } from "@/components/admin/store-editor/content"
import { SeoTab } from "@/components/admin/store-editor/seo"
import { MailTab } from "@/components/admin/store-editor/mail"
import { PushTab } from "@/components/admin/store-editor/push"
import { ModulesTab, moduleList } from "@/components/admin/store-editor/modules"
import { UsersTab, type StaffRow } from "@/components/admin/store-editor/users"
import { GeneralTab, type General } from "@/components/admin/store-editor/general"
import { SaveBar } from "@/components/admin/ui"
import { planById } from "@/lib/plans"

const tabs = [
  { id: "general", label: "General" },
  { id: "marca", label: "Marca" },
  { id: "contacto", label: "Contacto y WhatsApp" },
  { id: "contenido", label: "Contenido" },
  { id: "seo", label: "SEO y medición" },
  { id: "email", label: "Email" },
  { id: "notificaciones", label: "Notificaciones" },
  { id: "modulos", label: "Módulos y venta" },
  { id: "usuarios", label: "Usuarios" },
] as const
type TabId = (typeof tabs)[number]["id"]

/**
 * Configuración completa de una tienda. Cada pestaña guarda su propia sección
 * (los cambios de otras pestañas sin guardar se conservan al cambiar de pestaña).
 */
export function StoreEditor({
  store,
  general: g0,
  mail,
  push,
  staff,
  hostSuffix,
  initialTab,
}: {
  store: Store
  general: General
  mail: { gmailUser: string; fromName: string; notifyTo: string; hasPassword: boolean; reportDaily: boolean; reportRecipients: string }
  push: { appId: string; hasKey: boolean; envFallback: boolean }
  staff: StaffRow[]
  hostSuffix: string
  initialTab?: string
}) {
  const router = useRouter()
  const [tab, setTab] = useState<TabId>((tabs.find((t) => t.id === initialTab)?.id ?? "general") as TabId)
  const [general, setGeneral] = useState(g0)
  const [branding, setBranding] = useState<Branding>(store.branding)
  const [contact, setContact] = useState<Contact>(store.contact)
  const [content, setContent] = useState<Content>(store.content)
  const [seo, setSeo] = useState<Seo>({ ...store.seo, titleTemplate: store.seo.titleTemplate.replace(store.name, "{name}") })
  const [modules, setModules] = useState<StoreModules>(store.modules)
  const [salesMode, setSalesMode] = useState<SalesMode>(store.salesMode)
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
          ? await saveStoreGeneral(store.id, { ...general, salesMode }).then(async (r) => (r.ok && dirty.has("modulos") ? saveStoreSection(store.id, "modules", modules) : r))
          : tab === "marca"
            ? await saveStoreSection(store.id, "branding", branding)
            : tab === "contacto"
              ? await saveStoreSection(store.id, "contact", contact)
              : tab === "contenido"
                ? await saveStoreSection(store.id, "content", content)
                : tab === "seo"
                  ? await saveStoreSection(store.id, "seo", seo)
                  : tab === "modulos"
                    ? await Promise.all([saveStoreSection(store.id, "modules", modules), saveStoreGeneral(store.id, { ...general, salesMode })]).then(([a, b]) => (a.ok ? b : a))
                    : { ok: true as const }
      if (!r.ok) return setMsg({ error: r.error })
      setDirty((d) => {
        const n = new Set(d)
        n.delete(tab)
        return n
      })
      setMsg({ ok: "Guardado. El sitio ya se actualizó." })
      router.refresh()
    })

  const selfSaving = tab === "email" || tab === "notificaciones" || tab === "usuarios"

  return (
    <div>
      <nav aria-label="Secciones" className="-mx-4 mb-6 flex gap-1 overflow-x-auto border-b border-zinc-200 px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        {tabs.map((t) => (
          <button
            key={t.id}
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
          if (!selfSaving) save()
        }}
      >
        {tab === "general" && (
          <GeneralTab
            value={general}
            onChange={touch(setGeneral, "general")}
            storeId={store.id}
            hostSuffix={hostSuffix}
            onApplyPlan={async (id) => {
              const p = planById(id)
              if (!p) return { error: "Plan desconocido." }
              const name = (k: keyof StoreModules) => moduleList.find((m) => m.key === k)?.label ?? k
              const keys = Object.keys(p.modules) as (keyof StoreModules)[]
              const on = keys.filter((k) => p.modules[k] && !modules[k]).map(name)
              const off = keys.filter((k) => !p.modules[k] && modules[k]).map(name)
              // Se guarda en el momento: el plan elegido y sus módulos.
              const r = await saveStoreGeneral(store.id, { ...general, salesMode }).then((r) => (r.ok ? saveStoreSection(store.id, "modules", p.modules) : r))
              if (!r.ok) return { error: r.error }
              setModules(p.modules)
              setDirty((d) => {
                const n = new Set(d)
                n.delete("general")
                n.delete("modulos")
                return n
              })
              router.refresh()
              if (!on.length && !off.length) return { ok: `Guardado. Los módulos ya coincidían con el plan ${p.name}.` }
              return { ok: [`Plan ${p.name} aplicado y guardado.`, on.length && `Se prendió: ${on.join(", ")}.`, off.length && `Se apagó: ${off.join(", ")}.`].filter(Boolean).join(" ") }
            }}
          />
        )}
        {tab === "marca" && <BrandingTab value={branding} onChange={touch(setBranding, "marca")} storeId={store.id} storeName={general.name} plan={general.plan} />}
        {tab === "contacto" && <ContactTab value={contact} onChange={touch(setContact, "contacto")} />}
        {tab === "contenido" && <ContentTab value={content} onChange={touch(setContent, "contenido")} storeId={store.id} plan={general.plan} />}
        {tab === "seo" && <SeoTab value={seo} onChange={touch(setSeo, "seo")} storeId={store.id} store={store} />}
        {tab === "email" && <MailTab storeId={store.id} plan={general.plan} initial={mail} />}
        {tab === "notificaciones" && <PushTab storeId={store.id} siteUrl={store.url} plan={general.plan} initial={push} />}
        {tab === "modulos" && <ModulesTab plan={general.plan} modules={modules} onModules={touch(setModules, "modulos")} salesMode={salesMode} onSalesMode={touch(setSalesMode, "modulos")} />}
        {tab === "usuarios" && <UsersTab storeId={store.id} staff={staff} />}
        {!selfSaving && <SaveBar saving={saving} message={msg.ok} error={msg.error} />}
      </form>
    </div>
  )
}

export type { HomeSectionId, StoreStatus }
