"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { Trash2 } from "lucide-react"
import type { Brand, Category, Product, ProductImage, ProductVideo, Spec } from "@/lib/types"
import { deleteProduct, saveProduct } from "@/lib/actions/store-admin"
import { slugify, stockLabels } from "@/lib/utils"
import { Button, Card, Field, Input, SaveBar, Select, TextField, Toggle } from "@/components/admin/ui"
import { Gallery } from "@/components/admin/image-upload"
import { ListEditor, StringList } from "@/components/admin/list-editor"
import { SeoPreview } from "@/components/admin/seo-preview"

type Form = {
  id?: string
  name: string
  slug: string
  model: string
  sku: string
  productType: string
  summary: string
  description: string
  specs: Spec[]
  highlights: string[]
  applications: string[]
  images: ProductImage[]
  videos: ProductVideo[]
  badge: string
  price: string
  compareAtPrice: string
  currency: "ARS" | "USD"
  priceNote: string
  showPrice: boolean
  stockStatus: string
  stockQty: string
  condition: string
  featured: boolean
  active: boolean
  seoTitle: string
  seoDescription: string
  sortOrder: string
  categoryId: string
  brandId: string
}

const fromProduct = (p: Product | undefined, d: { currency: "ARS" | "USD"; priceNote: string }): Form => ({
  id: p?.id,
  name: p?.name ?? "",
  slug: p?.slug ?? "",
  model: p?.model ?? "",
  sku: p?.sku ?? "",
  productType: p?.productType ?? "",
  summary: p?.summary ?? "",
  description: p?.description ?? "",
  specs: p?.specs ?? [],
  highlights: p?.highlights ?? [],
  applications: p?.applications ?? [],
  images: p?.images ?? [],
  videos: p?.videos ?? [],
  badge: p?.badge ?? "",
  price: p?.price?.toString() ?? "",
  compareAtPrice: p?.compareAtPrice?.toString() ?? "",
  currency: p?.currency ?? d.currency,
  priceNote: p?.priceNote ?? d.priceNote,
  showPrice: p?.showPrice ?? true,
  stockStatus: p?.stockStatus ?? "in_stock",
  stockQty: p?.stockQty?.toString() ?? "",
  condition: p?.condition ?? "new",
  featured: p?.featured ?? false,
  active: p?.active ?? true,
  seoTitle: p?.seoTitle ?? "",
  seoDescription: p?.seoDescription ?? "",
  sortOrder: p?.sortOrder?.toString() ?? "0",
  categoryId: p?.categoryId ?? "",
  brandId: p?.brandId ?? "",
})

export function ProductForm({ product, categories, brands, defaults, storeUrl }: { product?: Product; categories: Category[]; brands: Brand[]; defaults: { currency: "ARS" | "USD"; priceNote: string }; storeUrl: string }) {
  const router = useRouter()
  const [f, setF] = useState<Form>(() => fromProduct(product, defaults))
  const [saving, start] = useTransition()
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})
  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((x) => ({ ...x, [k]: v }))
    setMsg({})
  }
  const slug = f.slug || slugify(f.name)

  const save = () =>
    start(async () => {
      const r = await saveProduct({ ...f, price: f.price, compareAtPrice: f.compareAtPrice, stockQty: f.stockQty })
      if (!r.ok) return setMsg({ error: r.error })
      setMsg({ ok: "Guardado. Ya se ve en el sitio." })
      if (!f.id && r.data) router.replace(`/admin/productos/${(r.data as { id: string }).id}`)
      else router.refresh()
    })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
      className="grid gap-6 lg:grid-cols-[1fr_320px] [&>*]:min-w-0"
    >
      <div className="space-y-6">
        <Card title="Información">
          <div className="space-y-4">
            <TextField label="Nombre" value={f.name} onChange={(v) => set("name", v)} required placeholder="Ej: Cargadora frontal LW300KN" />
            <TextField label="Resumen" hint="Una o dos líneas. Se ve en las tarjetas y en Google." value={f.summary} onChange={(v) => set("summary", v)} multiline={2} />
            <TextField label="Descripción" hint="Texto largo de la ficha. Separá párrafos con una línea en blanco." value={f.description} onChange={(v) => set("description", v)} multiline={6} />
          </div>
        </Card>

        <Card title="Fotos" description="La primera es la principal. Se optimizan solas (WebP, tamaño justo para cada pantalla).">
          <Gallery value={f.images} onChange={(v) => set("images", v)} altBase={f.name} />
        </Card>

        <Card title="Precio">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Precio">{(id) => <Input id={id} inputMode="decimal" value={f.price} onChange={(e) => set("price", e.target.value.replace(/[^\d.]/g, ""))} placeholder="Vacío = consultar" />}</Field>
            <Field label="Precio anterior (tachado)">{(id) => <Input id={id} inputMode="decimal" value={f.compareAtPrice} onChange={(e) => set("compareAtPrice", e.target.value.replace(/[^\d.]/g, ""))} placeholder="Opcional" />}</Field>
            <Field label="Moneda">
              {(id) => (
                <Select id={id} value={f.currency} onChange={(e) => set("currency", e.target.value as "ARS" | "USD")}>
                  <option value="ARS">Pesos (ARS)</option>
                  <option value="USD">Dólares (USD)</option>
                </Select>
              )}
            </Field>
            <TextField label="Nota del precio" value={f.priceNote} onChange={(v) => set("priceNote", v)} placeholder="+ IVA, precio de lista…" />
          </div>
          <div className="mt-2">
            <Toggle label="Mostrar el precio en el sitio" description="Apagado: se muestra “Consultar”." checked={f.showPrice} onChange={(v) => set("showPrice", v)} />
          </div>
        </Card>

        <Card title="Especificaciones" description="Las 2 primeras se ven en la tarjeta y las 3 primeras arriba en la ficha.">
          <ListEditor value={f.specs} onChange={(v) => set("specs", v)} fields={[{ key: "label", placeholder: "Dato (ej: Potencia)" }, { key: "value", placeholder: "Valor (ej: 125 HP)" }]} empty={{ label: "", value: "" }} addLabel="Agregar especificación" />
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card title="Puntos destacados" description="Se listan con un ✓ en la ficha.">
            <StringList value={f.highlights} onChange={(v) => set("highlights", v)} placeholder="Ej: Garantía oficial" addLabel="Agregar punto" />
          </Card>
          <Card title="Ideal para / etiquetas" description="Usos o rubros. También ayudan al buscador.">
            <StringList value={f.applications} onChange={(v) => set("applications", v)} placeholder="Ej: Construcción" addLabel="Agregar etiqueta" />
          </Card>
        </div>

        <Card title="Videos de YouTube" description="Pegá el link del video. Se cargan recién al darle play (no frenan la página).">
          <ListEditor value={f.videos as unknown as Record<string, string>[]} onChange={(v) => set("videos", v as unknown as ProductVideo[])} fields={[{ key: "youtubeId", placeholder: "Link de YouTube", wide: true }, { key: "title", placeholder: "Título del video" }]} empty={{ youtubeId: "", title: "", uploadDate: "" }} addLabel="Agregar video" max={10} />
        </Card>

        <Card title="Google (SEO)" description="Opcional: si lo dejás vacío se arma solo con el nombre y el resumen.">
          <div className="space-y-4">
            <TextField label="Título para Google" value={f.seoTitle} onChange={(v) => set("seoTitle", v)} placeholder={f.name} maxLength={120} />
            <TextField label="Descripción para Google" value={f.seoDescription} onChange={(v) => set("seoDescription", v)} placeholder={f.summary} multiline={3} />
            <TextField label="URL" hint={`${storeUrl}/productos/${slug}`} value={f.slug} onChange={(v) => set("slug", slugify(v))} placeholder={slugify(f.name)} />
            <SeoPreview url={`${storeUrl.replace(/^https?:\/\//, "")} › productos › ${slug}`} title={f.seoTitle || f.name} description={f.seoDescription || f.summary} />
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Publicación">
          <Toggle label="Visible en el sitio" checked={f.active} onChange={(v) => set("active", v)} />
          <Toggle label="Destacado en la home" checked={f.featured} onChange={(v) => set("featured", v)} />
          <div className="mt-3 space-y-4">
            <TextField label="Etiqueta" hint="Ej: Nuevo, Oferta, Entrega inmediata" value={f.badge} onChange={(v) => set("badge", v)} maxLength={40} />
          </div>
        </Card>
        <Card title="Stock">
          <div className="space-y-4">
            <Field label="Disponibilidad">
              {(id) => (
                <Select id={id} value={f.stockStatus} onChange={(e) => set("stockStatus", e.target.value)}>
                  {Object.entries(stockLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </Select>
              )}
            </Field>
            <Field label="Cantidad (opcional)">{(id) => <Input id={id} inputMode="numeric" value={f.stockQty} onChange={(e) => set("stockQty", e.target.value.replace(/\D/g, ""))} />}</Field>
            <Field label="Estado">
              {(id) => (
                <Select id={id} value={f.condition} onChange={(e) => set("condition", e.target.value)}>
                  <option value="new">Nuevo</option>
                  <option value="used">Usado</option>
                  <option value="refurbished">Reacondicionado</option>
                </Select>
              )}
            </Field>
          </div>
        </Card>
        <Card title="Organización">
          <div className="space-y-4">
            <Field label="Categoría">
              {(id) => (
                <Select id={id} value={f.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                  <option value="">Sin categoría</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.parentId ? "— " : ""}{c.name}</option>)}
                </Select>
              )}
            </Field>
            <Field label="Marca">
              {(id) => (
                <Select id={id} value={f.brandId} onChange={(e) => set("brandId", e.target.value)}>
                  <option value="">Sin marca</option>
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </Select>
              )}
            </Field>
            <TextField label="Tipo de producto" value={f.productType} onChange={(v) => set("productType", v)} placeholder="Ej: Cargadora frontal" />
            <div className="grid grid-cols-2 gap-3">
              <TextField label="Modelo" value={f.model} onChange={(v) => set("model", v)} />
              <TextField label="Código / SKU" value={f.sku} onChange={(v) => set("sku", v)} />
            </div>
            <TextField label="Orden" hint="Menor número = aparece primero" value={f.sortOrder} onChange={(v) => set("sortOrder", v.replace(/[^\d-]/g, ""))} inputMode="numeric" />
          </div>
        </Card>
        {f.id && (
          <Card>
            <Button
              type="button"
              variant="ghost"
              className="w-full text-red-600"
              onClick={() =>
                confirm(`¿Eliminar "${f.name}"? No se puede deshacer. Si solo querés sacarlo del sitio, apagá “Visible”.`) &&
                start(async () => {
                  const r = await deleteProduct(f.id!)
                  if (r.ok) router.replace("/admin/productos")
                  else setMsg({ error: r.error })
                })
              }
            >
              <Trash2 className="h-4 w-4" /> Eliminar producto
            </Button>
          </Card>
        )}
      </div>

      <div className="lg:col-span-2">
        <SaveBar saving={saving} message={msg.ok} error={msg.error} extra={f.id ? <a href={`/productos/${slug}`} target="_blank" rel="noopener" className="hidden text-sm font-semibold text-zinc-600 hover:underline sm:inline">Ver en el sitio</a> : undefined} />
      </div>
    </form>
  )
}
