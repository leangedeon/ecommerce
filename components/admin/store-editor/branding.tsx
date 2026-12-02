"use client"

import type { Branding, FontChoice, HeroStyle } from "@/lib/types"
import { applyPlanBranding, designFor, planById, planThatUnlocks } from "@/lib/plans"
import { themeVars, contrast } from "@/lib/theme"
import { Card, Field, Select, Toggle } from "@/components/admin/ui"
import { SingleImage } from "@/components/admin/image-upload"

const fonts: { id: FontChoice; label: string; css: string }[] = [
  { id: "barlow", label: "Barlow Condensed · industrial", css: "var(--font-barlow)" },
  { id: "oswald", label: "Oswald · impacto", css: "var(--font-oswald)" },
  { id: "montserrat", label: "Montserrat · moderna", css: "var(--font-montserrat)" },
  { id: "poppins", label: "Poppins · amigable", css: "var(--font-poppins)" },
  { id: "playfair", label: "Playfair Display · elegante", css: "var(--font-playfair)" },
  { id: "inter", label: "Inter · neutra", css: "var(--font-inter)" },
  { id: "system", label: "Del sistema · la más rápida", css: "ui-sans-serif, system-ui" },
]

/** Combinaciones probadas: un clic y después se ajusta. */
const presets: { name: string; colors: Branding["colors"]; font: FontChoice; radius: Branding["radius"]; upper: boolean; ph?: Branding["placeholder"] }[] = [
  { name: "Industrial (negro y amarillo)", colors: { primary: "#f5b400", dark: "#0d0e10", paper: "#f6f5f1", surface: "#ffffff", text: "#15171a" }, font: "barlow", radius: "sm", upper: true, ph: "poster" },
  { name: "Corporativo azul", colors: { primary: "#2563eb", dark: "#0f172a", paper: "#f8fafc", surface: "#ffffff", text: "#0f172a" }, font: "inter", radius: "md", upper: false },
  { name: "Agro verde", colors: { primary: "#65a30d", dark: "#14201a", paper: "#f7f8f3", surface: "#ffffff", text: "#1a2414" }, font: "montserrat", radius: "md", upper: false },
  { name: "Rojo potente", colors: { primary: "#dc2626", dark: "#18181b", paper: "#fafafa", surface: "#ffffff", text: "#18181b" }, font: "oswald", radius: "sm", upper: true },
  { name: "Moda / boutique", colors: { primary: "#be185d", dark: "#1c1917", paper: "#fdf8f6", surface: "#ffffff", text: "#1c1917" }, font: "playfair", radius: "none", upper: false },
  { name: "Fresco naranja", colors: { primary: "#f97316", dark: "#1e1b4b", paper: "#fffbf5", surface: "#ffffff", text: "#1e1b4b" }, font: "poppins", radius: "lg", upper: false },
]

const colorFields: { key: keyof Branding["colors"]; label: string; hint: string }[] = [
  { key: "primary", label: "Color de marca", hint: "Botones y acentos" },
  { key: "dark", label: "Fondo oscuro", hint: "Header, hero y footer" },
  { key: "paper", label: "Fondo de página", hint: "Detrás de todo" },
  { key: "surface", label: "Tarjetas", hint: "Productos y cajas" },
  { key: "text", label: "Texto", hint: "Texto principal" },
]

const heroStyles: { id: HeroStyle; label: string }[] = [
  { id: "simple", label: "Simple: texto centrado, sin foto" },
  { id: "split", label: "Texto y foto al costado" },
  { id: "full", label: "Foto de fondo a todo el ancho" },
]

/** Cartel para lo que el plan contratado no incluye. */
export function PlanLock({ test, children }: { test: (d: ReturnType<typeof designFor>) => boolean; children?: React.ReactNode }) {
  return (
    <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-700">
      <span aria-hidden="true">🔒</span> {children ?? "Disponible"} en el plan {planThatUnlocks(test)}.
    </p>
  )
}

export function BrandingTab({ value: b, onChange, storeId, storeName, plan }: { value: Branding; onChange: (v: Branding) => void; storeId: string; storeName: string; plan: string }) {
  const d = designFor(plan)
  const planName = planById(plan)?.name
  const set = <K extends keyof Branding>(k: K, v: Branding[K]) => onChange({ ...b, [k]: v })
  const setColor = (k: keyof Branding["colors"], v: string) => onChange({ ...b, colors: { ...b.colors, [k]: v } })
  const lowContrast = contrast(b.colors.text, b.colors.paper) < 4.5

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px] [&>*]:min-w-0">
      <div className="space-y-6">
        {planName && (
          <p className="rounded-lg bg-zinc-50 p-3 text-sm text-zinc-600 ring-1 ring-zinc-200">
            Plan <strong>{planName}</strong>: {planById(plan)!.look} Lo bloqueado se guarda igual y se aplica si la tienda sube de plan.
          </p>
        )}
        <Card title="Logo e ícono" description="PNG con fondo transparente o SVG. Se optimiza solo.">
          <div className="grid gap-6 sm:grid-cols-2">
            <SingleImage label="Logo (fondo claro)" value={b.logoUrl} preset="logo" storeId={storeId} onChange={(url, d) => onChange({ ...b, logoUrl: url, ...(d?.width && d.height ? { logoWidth: d.width, logoHeight: d.height } : {}) })} />
            <SingleImage label="Logo para fondo oscuro" hint="Header y footer. Si no lo cargás, se usa el otro." value={b.logoDarkUrl} preset="logo" storeId={storeId} dark onChange={(url, d) => onChange({ ...b, logoDarkUrl: url, ...(d?.width && d.height && !b.logoUrl ? { logoWidth: d.width, logoHeight: d.height } : {}) })} />
            <SingleImage label="Favicon / ícono de la app" hint="Cuadrado, 512×512 ideal. Sin él se arma con la inicial." value={b.faviconUrl} preset="icon" storeId={storeId} onChange={(url) => set("faviconUrl", url)} />
          </div>
        </Card>

        <Card title="Colores">
          <p className="mb-2 text-sm font-medium">Combinaciones listas</p>
          <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
            {presets.map((p) => (
              <button key={p.name} type="button" disabled={d.palette !== "full"} onClick={() => onChange({ ...b, colors: p.colors, font: p.font, radius: p.radius, uppercaseHeadings: p.upper, placeholder: p.ph ?? "soft" })} className="flex shrink-0 items-center gap-2 rounded-full bg-zinc-50 py-1.5 pl-1.5 pr-3 text-xs font-medium ring-1 ring-zinc-200 hover:ring-zinc-400 disabled:opacity-40">
                <span className="flex">
                  <span className="h-6 w-6 rounded-full ring-2 ring-white" style={{ background: p.colors.dark }} />
                  <span className="-ml-2 h-6 w-6 rounded-full ring-2 ring-white" style={{ background: p.colors.primary }} />
                </span>
                {p.name}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {colorFields.map((c) => (
              <label key={c.key} className={`flex items-center gap-3 rounded-lg p-2 ring-1 ring-zinc-200 ${d.palette !== "full" && c.key !== "primary" ? "pointer-events-none opacity-40" : ""}`}>
                <input type="color" value={b.colors[c.key]} disabled={d.palette !== "full" && c.key !== "primary"} onChange={(e) => setColor(c.key, e.target.value)} className="h-11 w-11 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0" aria-label={c.label} />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{c.label}</span>
                  <input value={b.colors[c.key]} onChange={(e) => setColor(c.key, e.target.value)} className="w-24 bg-transparent font-mono text-xs text-zinc-500 outline-none" aria-label={`${c.label} en hexadecimal`} />
                  <span className="block text-xs text-zinc-400">{c.hint}</span>
                </span>
              </label>
            ))}
          </div>
          {d.palette !== "full" && <PlanLock test={(x) => x.palette === "full"}>Plantilla clara fija: solo cambia el color de marca. La paleta completa está disponible</PlanLock>}
          {lowContrast && <p className="mt-3 text-sm text-amber-700">⚠️ El texto y el fondo tienen poco contraste: afecta la lectura y el puntaje de accesibilidad de Lighthouse.</p>}
          <p className="mt-3 text-xs text-zinc-500">El color del texto sobre cada fondo se calcula solo para que siempre se lea bien.</p>
        </Card>

        <Card title="Tipografía y forma">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tipografía de títulos" hint="El texto corrido usa la fuente del sistema (0 KB).">
              {(id) => (
                <Select id={id} value={b.font} disabled={!d.fonts} onChange={(e) => set("font", e.target.value as FontChoice)}>
                  {fonts.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                </Select>
              )}
            </Field>
            <Field label="Esquinas">
              {(id) => (
                <Select id={id} value={b.radius} disabled={!d.shape} onChange={(e) => set("radius", e.target.value as Branding["radius"])}>
                  <option value="none">Rectas</option>
                  <option value="sm">Apenas redondeadas</option>
                  <option value="md">Redondeadas</option>
                  <option value="lg">Muy redondeadas</option>
                </Select>
              )}
            </Field>
          </div>
          <Field label="Productos sin foto" className="mt-4" hint="Cómo se muestran hasta que se carguen fotos reales.">
            {(id) => (
              <Select id={id} value={b.placeholder} onChange={(e) => set("placeholder", e.target.value as Branding["placeholder"])}>
                <option value="soft">Suave: ícono del tipo de producto</option>
                <option value="poster" disabled={!d.poster}>Afiche oscuro con el modelo (rubros técnicos){d.poster ? "" : " · Premium"}</option>
              </Select>
            )}
          </Field>
          <div className={`mt-2 ${d.shape ? "" : "pointer-events-none opacity-40"}`}>
            <Toggle label="Títulos en mayúsculas" checked={b.uppercaseHeadings} onChange={(v) => set("uppercaseHeadings", v)} />
          </div>
          {!d.fonts && <PlanLock test={(x) => x.fonts}>Tipografía de marca, esquinas y mayúsculas: disponible</PlanLock>}
        </Card>

        <Card title="Estilo de portada" description="Cómo se arma el inicio del sitio.">
          <div className="grid gap-2">
            {heroStyles.map((h) => {
              const ok = d.heroStyles.includes(h.id)
              return (
                <label key={h.id} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 ring-1 ring-zinc-200 ${ok ? "cursor-pointer" : "opacity-40"}`}>
                  <input type="radio" name="heroStyle" value={h.id} checked={applyPlanBranding(b, d).heroStyle === h.id} disabled={!ok} onChange={() => set("heroStyle", h.id)} className="h-4 w-4" />
                  <span className="text-sm">{h.label}</span>
                  {!ok && <span className="ml-auto text-xs font-medium text-amber-700">🔒 {planThatUnlocks((x) => x.heroStyles.includes(h.id))}</span>}
                </label>
              )
            })}
          </div>
          {!d.effects && <PlanLock test={(x) => x.effects}>Grilla técnica, brillo de color y franjas de marca: disponible</PlanLock>}
        </Card>
      </div>

      <div className="xl:sticky xl:top-8 xl:self-start">
        <p className="mb-2 text-sm font-medium text-zinc-600">Vista previa</p>
        <Preview b={applyPlanBranding(b, d)} name={storeName} />
      </div>
    </div>
  )
}

/** Mini sitio con los colores elegidos (usa el mismo cálculo de tema que el sitio real). */
function Preview({ b, name }: { b: Branding; name: string }) {
  const vars = themeVars(b) as React.CSSProperties
  const font = fonts.find((f) => f.id === b.font)?.css
  const h = { fontFamily: font, textTransform: b.uppercaseHeadings ? "uppercase" : "none" } as React.CSSProperties
  const r = "var(--radius)"
  const logo = b.logoDarkUrl || b.logoUrl
  return (
    <div style={{ ...vars, background: "var(--paper)", color: "var(--text)" }} className="overflow-hidden rounded-xl shadow-lg ring-1 ring-zinc-200">
      <div style={{ background: "var(--signal)", color: "var(--signal-ink)" }} className="px-4 py-1.5 text-[10px] font-medium">Envíos a todo el país</div>
      <div style={{ background: "var(--ink)", color: "var(--on-ink)" }} className="flex items-center justify-between px-4 py-3">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="h-7 w-auto max-w-[140px] object-contain" />
        ) : (
          <span className="flex items-center gap-2 text-lg font-bold" style={h}>
            <span style={{ background: "var(--signal)", color: "var(--signal-ink)", borderRadius: r }} className="grid h-7 w-7 place-items-center text-sm">{name[0]}</span>
            {name}
          </span>
        )}
        <span style={{ background: "var(--signal)", color: "var(--signal-ink)", borderRadius: r }} className="px-3 py-1.5 text-xs font-semibold">Consultar</span>
      </div>
      <div style={{ background: "var(--ink)", color: "var(--on-ink)" }} className="px-4 pb-6 pt-4">
        <p className="text-3xl font-bold leading-none" style={h}>
          Bienvenidos a <span style={{ color: "var(--signal)" }}>{name}</span>
        </p>
        <p className="mt-2 text-xs opacity-70">Así se ve el inicio de la tienda.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 p-4">
        {[1, 2].map((i) => (
          <div key={i} style={{ background: "var(--surface)", borderRadius: r, boxShadow: "0 0 0 1px var(--line)" }} className="overflow-hidden">
            <div style={{ background: "var(--ink)" }} className="aspect-[4/3]" />
            <div className="p-2.5">
              <p className="text-[9px] uppercase" style={{ color: "var(--muted)" }}>Marca · Tipo</p>
              <p className="text-sm font-bold leading-tight" style={h}>Producto {i}</p>
              <p className="mt-1 text-sm font-bold" style={h}>$ 120.000</p>
              <span style={{ background: "#0e7a3e", borderRadius: r }} className="mt-2 block py-1 text-center text-[10px] font-semibold text-white">WhatsApp</span>
            </div>
          </div>
        ))}
      </div>
      <div style={{ background: "var(--signal)", color: "var(--signal-ink)" }} className="px-4 py-4 text-lg font-bold" >
        <span style={h}>¿Tenés dudas?</span>
      </div>
    </div>
  )
}
