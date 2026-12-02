"use client"

import { ArrowDown, ArrowUp } from "lucide-react"
import type { Content, HomeSectionId, Pillar, Stat } from "@/lib/types"
import { Card, Field, Select, TextField, Toggle } from "@/components/admin/ui"
import { SingleImage } from "@/components/admin/image-upload"
import { ListEditor, StringList } from "@/components/admin/list-editor"
import { iconNames } from "@/components/store/icons"
import { designFor } from "@/lib/plans"
import { PlanLock } from "@/components/admin/store-editor/branding"

const sectionLabels: Record<HomeSectionId, string> = {
  categories: "Categorías",
  featured: "Productos destacados",
  pillars: "Por qué elegirnos",
  brands: "Cinta de marcas",
  byCategory: "Productos de la categoría principal",
  finance: "Simulador de financiación",
  guides: "Guías",
  faq: "Preguntas frecuentes",
  about: "Quiénes somos",
  cta: "Llamado final (CTA)",
}
const allSections = Object.keys(sectionLabels) as HomeSectionId[]

export function ContentTab({ value: c, onChange, storeId, plan }: { value: Content; onChange: (v: Content) => void; storeId: string; plan: string }) {
  const d = designFor(plan)
  const set = <K extends keyof Content>(k: K, v: Content[K]) => onChange({ ...c, [k]: v })
  const hero = (k: keyof Content["hero"], v: string | string[]) => onChange({ ...c, hero: { ...c.hero, [k]: v } })
  const order = [...c.homeSections, ...allSections.filter((s) => !c.homeSections.includes(s))]
  const move = (i: number, d: number) => {
    const next = [...order]
    const [it] = next.splice(i, 1)
    next.splice(i + d, 0, it)
    set("homeSections", next.filter((s) => c.homeSections.includes(s)))
  }

  return (
    <div className="space-y-6">
      <Card title="Portada (hero)" description="Lo primero que se ve. El título es el H1 de la home: incluí lo que vendés.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Volanta" value={c.hero.eyebrow} onChange={(v) => hero("eyebrow", v)} placeholder="Maquinaria vial · Motores · Repuestos" className="sm:col-span-2" />
          <TextField label="Título" value={c.hero.title} onChange={(v) => hero("title", v)} placeholder="Máquinas que" />
          <TextField label="Parte resaltada (color de marca)" value={c.hero.highlight} onChange={(v) => hero("highlight", v)} placeholder="no paran." />
        </div>
        <div className="mt-4 space-y-4">
          <TextField label="Bajada" value={c.hero.lead} onChange={(v) => hero("lead", v)} multiline={2} />
          <TextField label="Producto destacado (slug)" hint="Su foto va al costado del título. Vacío: el primer destacado con foto." value={c.hero.productSlug} onChange={(v) => hero("productSlug", v)} />
          {d.heroImage ? (
            <SingleImage label="Imagen de portada (opcional)" hint="Reemplaza la del producto. Horizontal, mín. 1200 px." value={c.hero.imageUrl} onChange={(v) => hero("imageUrl", v)} preset="banner" storeId={storeId} />
          ) : (
            <PlanLock test={(x) => x.heroImage}>Portada con foto: disponible</PlanLock>
          )}
          <div>
            <p className="mb-2 text-sm font-medium">Búsquedas sugeridas</p>
            <StringList value={c.hero.chips} onChange={(v) => hero("chips", v)} placeholder="Ej: Cargadoras" addLabel="Agregar búsqueda" />
          </div>
        </div>
      </Card>

      <Card title="Números" description="Debajo de la portada. Ej: +150 / equipos en catálogo.">
        {!d.stats && <PlanLock test={(x) => x.stats}>Se cargan pero no se muestran: los números en la portada están disponibles</PlanLock>}
        <ListEditor value={c.stats as unknown as Record<string, string>[]} onChange={(v) => set("stats", v as unknown as Stat[])} fields={[{ key: "value", placeholder: "Número" }, { key: "label", placeholder: "Texto", wide: true }]} empty={{ value: "", label: "" }} addLabel="Agregar número" max={4} />
      </Card>

      <Card title="Barra superior" description="Mensajes del borde superior (solo en desktop).">
        <StringList value={c.topbar} onChange={(v) => set("topbar", v)} placeholder="Ej: Envíos a todo el país" addLabel="Agregar mensaje" />
      </Card>

      <Card title="Secciones de la home" description="Prendé, apagá y ordená. Las que no tienen contenido no se muestran.">
        {d.sections && <PlanLock test={(x) => !x.sections}>Este plan usa un orden fijo ({d.sections.map((x) => sectionLabels[x]).join(", ")}). Elegir y ordenar secciones está disponible</PlanLock>}
        <ul className={`${d.sections ? "pointer-events-none opacity-40" : ""} mt-2 divide-y divide-zinc-100 rounded-lg ring-1 ring-zinc-200`}>
          {order.map((s, i) => {
            const on = c.homeSections.includes(s)
            return (
              <li key={s} className="flex items-center gap-2 px-3 py-1.5">
                <input type="checkbox" checked={on} onChange={(e) => set("homeSections", e.target.checked ? order.filter((x) => x === s || c.homeSections.includes(x)) : c.homeSections.filter((x) => x !== s))} className="h-5 w-5" aria-label={sectionLabels[s]} />
                <span className={`flex-1 text-sm ${on ? "" : "text-zinc-400"}`}>{sectionLabels[s]}</span>
                <button type="button" disabled={!on || i === 0} onClick={() => move(i, -1)} aria-label="Subir" className="grid h-9 w-9 place-items-center rounded text-zinc-500 hover:bg-zinc-100 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                <button type="button" disabled={!on || i >= c.homeSections.length - 1} onClick={() => move(i, 1)} aria-label="Bajar" className="grid h-9 w-9 place-items-center rounded text-zinc-500 hover:bg-zinc-100 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
              </li>
            )
          })}
        </ul>
      </Card>

      <Card title="Destacados y por qué elegirnos">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Título de destacados" value={c.featuredTitle} onChange={(v) => set("featuredTitle", v)} />
          <TextField label="Bajada de destacados" value={c.featuredLead} onChange={(v) => set("featuredLead", v)} />
          <TextField label="Título de “por qué elegirnos”" value={c.pillarsTitle} onChange={(v) => set("pillarsTitle", v)} className="sm:col-span-2" />
        </div>
        <div className="mt-4">
          <ListEditor value={c.pillars as unknown as Record<string, string>[]} onChange={(v) => set("pillars", v as unknown as Pillar[])} fields={[{ key: "icon", placeholder: "Ícono", options: iconNames }, { key: "title", placeholder: "Título" }, { key: "text", placeholder: "Texto", wide: true }]} empty={{ icon: "Sparkles", title: "", text: "" }} addLabel="Agregar pilar" max={8} />
        </div>
      </Card>

      <Card title="Quiénes somos" description="Página /empresa y sección opcional de la home.">
        <div className="space-y-4">
          <TextField label="Título" value={c.about.title} onChange={(v) => set("about", { ...c.about, title: v })} />
          <TextField label="Texto" hint="Separá párrafos con una línea en blanco." value={c.about.body} onChange={(v) => set("about", { ...c.about, body: v })} multiline={8} />
          <SingleImage label="Foto" value={c.about.imageUrl} onChange={(v) => set("about", { ...c.about, imageUrl: v })} preset="banner" storeId={storeId} />
        </div>
      </Card>

      <Card title="Llamado final">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Título" value={c.cta.title} onChange={(v) => set("cta", { ...c.cta, title: v })} />
          <TextField label="Texto" value={c.cta.text} onChange={(v) => set("cta", { ...c.cta, text: v })} />
          <TextField label="Botón de WhatsApp" value={c.cta.button} onChange={(v) => set("cta", { ...c.cta, button: v })} />
        </div>
      </Card>

      <Card title="Textos y precios">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Nombre del catálogo" hint="Menú, migas y títulos. Ej: Productos, Equipos, Colección" value={c.catalogLabel} onChange={(v) => set("catalogLabel", v)} />
          <TextField label="Verbo de consulta" hint="Botón principal. Ej: Cotizar, Consultar, Pedir precio" value={c.quoteLabel} onChange={(v) => set("quoteLabel", v)} />
          <Field label="Moneda por defecto">
            {(id) => (
              <Select id={id} value={c.defaultCurrency} onChange={(e) => set("defaultCurrency", e.target.value as "ARS" | "USD")}>
                <option value="ARS">Pesos (ARS)</option>
                <option value="USD">Dólares (USD)</option>
              </Select>
            )}
          </Field>
          <TextField label="Nota de precio por defecto" value={c.priceNote} onChange={(v) => set("priceNote", v)} placeholder="+ IVA" />
          <TextField label="Texto del footer" value={c.footerText} onChange={(v) => set("footerText", v)} multiline={2} className="sm:col-span-2" />
        </div>
        <div className="mt-2">
          <Toggle label="Hace envíos a todo el país" checked={c.shipsNationwide} onChange={(v) => set("shipsNationwide", v)} />
        </div>
      </Card>

      <Card title="Simulador de financiación" description="Se ve si el módulo está activo.">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="TNA de referencia (%)" value={String(c.finance.annualRate)} onChange={(v) => set("finance", { ...c.finance, annualRate: Number(v.replace(/[^\d.]/g, "")) || 0 })} inputMode="decimal" />
          <TextField label="Anticipo sugerido (%)" value={String(c.finance.downPayment)} onChange={(v) => set("finance", { ...c.finance, downPayment: Math.min(90, Number(v.replace(/\D/g, "")) || 0) })} inputMode="numeric" />
          <TextField label="Plazos (meses, con coma)" value={c.finance.terms.join(", ")} onChange={(v) => set("finance", { ...c.finance, terms: v.split(",").map((x) => parseInt(x)).filter((x) => x > 0).slice(0, 6) })} />
        </div>
        <div className="mt-4">
          <TextField label="Aclaración" value={c.finance.note} onChange={(v) => set("finance", { ...c.finance, note: v })} />
        </div>
      </Card>
    </div>
  )
}
