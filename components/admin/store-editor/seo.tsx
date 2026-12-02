"use client"

import type { Seo, Store } from "@/lib/types"
import { Card, Field, Select, TextField, Toggle } from "@/components/admin/ui"
import { SingleImage } from "@/components/admin/image-upload"
import { StringList } from "@/components/admin/list-editor"
import { SeoPreview } from "@/components/admin/seo-preview"

const businessTypes = [
  ["Store", "Tienda (general)"],
  ["LocalBusiness", "Negocio local"],
  ["AutoPartsStore", "Repuestos de autos"],
  ["AutomotiveBusiness", "Automotor / maquinaria"],
  ["HardwareStore", "Ferretería / corralón"],
  ["HomeGoodsStore", "Hogar y deco"],
  ["FurnitureStore", "Muebles"],
  ["ClothingStore", "Ropa"],
  ["ElectronicsStore", "Electrónica"],
  ["SportingGoodsStore", "Deportes"],
  ["PetStore", "Mascotas"],
  ["GardenStore", "Jardín y agro"],
  ["Pharmacy", "Farmacia"],
  ["FoodEstablishment", "Gastronomía"],
  ["ProfessionalService", "Servicios profesionales"],
] as const

export function SeoTab({ value: s, onChange, storeId, store }: { value: Seo; onChange: (v: Seo) => void; storeId: string; store: Store }) {
  const set = <K extends keyof Seo>(k: K, v: Seo[K]) => onChange({ ...s, [k]: v })
  const sampleTitle = s.titleTemplate.replace("{name}", store.name).replace("%s", "Cargadora frontal LW300KN")
  return (
    <div className="space-y-6">
      <Card title="Home en Google">
        <div className="space-y-4">
          <TextField label="Título de la home" hint="50-60 caracteres. Marca + qué vendés + dónde." value={s.title} onChange={(v) => set("title", v)} placeholder={`${store.name} · …`} />
          <TextField label="Descripción" hint="140-158 caracteres. También es el texto por defecto de las páginas internas." value={s.description} onChange={(v) => set("description", v)} multiline={3} />
          <SeoPreview url={store.url.replace(/^https?:\/\//, "")} title={s.title || store.name} description={s.description} />
          <TextField label="Plantilla de títulos internos" hint={<>%s = título de la página, {"{name}"} = nombre de la tienda. Ejemplo: “{sampleTitle}”</>} value={s.titleTemplate} onChange={(v) => set("titleTemplate", v)} />
          <TextField label="Palabras clave" hint="Separadas por coma. Google casi no las usa, pero sirven de guía para el contenido." value={s.keywords.join(", ")} onChange={(v) => set("keywords", v.split(",").map((x) => x.trim()).filter(Boolean))} />
        </div>
      </Card>

      <Card title="Redes sociales (Open Graph)">
        <SingleImage label="Imagen al compartir" hint="1200×630. Vacío: se genera sola con el logo y los colores." value={s.ogImageUrl} onChange={(v) => set("ogImageUrl", v)} preset="banner" storeId={storeId} />
      </Card>

      <Card title="Datos estructurados" description="Le dicen a Google (y a ChatGPT, Perplexity, Gemini) qué tipo de negocio es.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tipo de negocio">
            {(id) => (
              <Select id={id} value={s.businessType} onChange={(e) => set("businessType", e.target.value)}>
                {businessTypes.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </Select>
            )}
          </Field>
          <Field label="Rango de precios">
            {(id) => (
              <Select id={id} value={s.priceRange} onChange={(e) => set("priceRange", e.target.value)}>
                {["$", "$$", "$$$", "$$$$"].map((p) => <option key={p}>{p}</option>)}
              </Select>
            )}
          </Field>
        </div>
        <p className="mb-2 mt-4 text-sm font-medium">Temas en los que es experto</p>
        <StringList value={s.knowsAbout} onChange={(v) => set("knowsAbout", v)} placeholder="Ej: Motores diésel" addLabel="Agregar tema" />
      </Card>

      <Card title="Verificación de buscadores">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Google Search Console" hint="Solo el código del meta tag (content=“…”)" value={s.googleVerification} onChange={(v) => set("googleVerification", v.trim())} />
          <TextField label="Bing Webmaster" value={s.bingVerification} onChange={(v) => set("bingVerification", v.trim())} />
        </div>
      </Card>

      <Card title="Medición y campañas" description="Se cargan solo si el visitante acepta las cookies y de forma diferida: no afectan el puntaje de Lighthouse.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Google Tag Manager" value={s.gtmId} onChange={(v) => set("gtmId", v.trim())} placeholder="GTM-XXXXXXX" />
          <TextField label="Google Analytics 4" hint="Si usás GTM, configuralo adentro y dejá esto vacío." value={s.gaId} onChange={(v) => set("gaId", v.trim())} placeholder="G-XXXXXXXXXX" />
          <TextField label="Google Ads" value={s.googleAdsId} onChange={(v) => set("googleAdsId", v.trim())} placeholder="AW-XXXXXXXXX" />
          <TextField label="Meta Pixel" value={s.metaPixelId} onChange={(v) => set("metaPixelId", v.replace(/\D/g, ""))} placeholder="1234567890" />
        </div>
        <div className="mt-4 rounded-lg bg-zinc-50 p-3 text-xs text-zinc-600">
          Feed para Google Merchant Center: <code className="break-all">{store.url}/feeds/google-merchant.xml</code> · Sitemap: <code className="break-all">{store.url}/sitemap.xml</code>
        </div>
      </Card>

      <Card>
        <Toggle label="Ocultar de los buscadores (noindex)" description="Para sitios en armado. Las tiendas en borrador ya no se indexan." checked={s.noindex} onChange={(v) => set("noindex", v)} />
      </Card>
    </div>
  )
}
