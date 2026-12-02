"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { ChevronRight, Plus, Trash2, X } from "lucide-react"
import type { Brand, Category, Faq } from "@/lib/types"
import { deleteBrand, deleteCategory, saveBrand, saveCategory } from "@/lib/actions/store-admin"
import { slugify } from "@/lib/utils"
import { Badge, Button, EmptyState, Field, SaveBar, Select, TextField, Toggle } from "@/components/admin/ui"
import { SingleImage } from "@/components/admin/image-upload"
import { ListEditor } from "@/components/admin/list-editor"

/** Lista + panel lateral de edición (en mobile ocupa toda la pantalla). */
function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-zinc-900/50" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col bg-zinc-50" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3">
          <h2 className="font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Cerrar" className="grid h-11 w-11 place-items-center rounded-lg hover:bg-zinc-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  )
}

type CatForm = { id?: string; name: string; slug: string; shortName: string; description: string; intro: string; imageUrl: string; seoTitle: string; seoDescription: string; faqs: Faq[]; sortOrder: string; active: boolean; parentId: string }
const emptyCat: CatForm = { name: "", slug: "", shortName: "", description: "", intro: "", imageUrl: "", seoTitle: "", seoDescription: "", faqs: [], sortOrder: "0", active: true, parentId: "" }

export function CategoryManager({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const router = useRouter()
  const [edit, setEdit] = useState<CatForm | null>(null)
  const [saving, start] = useTransition()
  const [error, setError] = useState("")
  const open = (c?: Category) => {
    setError("")
    setEdit(c ? { ...c, sortOrder: String(c.sortOrder), parentId: c.parentId ?? "" } : { ...emptyCat, sortOrder: String(categories.length + 1) })
  }
  const set = <K extends keyof CatForm>(k: K, v: CatForm[K]) => setEdit((e) => (e ? { ...e, [k]: v } : e))
  const roots = categories.filter((c) => !c.parentId)

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => open()}><Plus className="h-4 w-4" /> Nueva categoría</Button>
      </div>
      {categories.length ? (
        <ul className="divide-y divide-zinc-100 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-zinc-200">
          {[...roots, ...categories.filter((c) => c.parentId && !roots.some((r) => r.id === c.parentId))].flatMap((r) => [r, ...categories.filter((c) => c.parentId === r.id)]).map((c) => (
            <li key={c.id}>
              <button onClick={() => open(c)} className={`flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left hover:bg-zinc-50 ${c.parentId ? "pl-10" : ""}`}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{c.name}</span>
                  <span className="block truncate text-xs text-zinc-500">/{c.slug} · {counts[c.id] ?? 0} productos</span>
                </span>
                {!c.active && <Badge tone="amber">Oculta</Badge>}
                <ChevronRight className="h-4 w-4 text-zinc-400" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Sin categorías" text="Las categorías arman el menú del sitio y tienen su propia página optimizada para Google." action={<Button onClick={() => open()}>Crear la primera</Button>} />
      )}

      {edit && (
        <Drawer title={edit.id ? "Editar categoría" : "Nueva categoría"} onClose={() => setEdit(null)}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              start(async () => {
                const r = await saveCategory(edit)
                if (!r.ok) return setError(r.error)
                setEdit(null)
                router.refresh()
              })
            }}
          >
            <TextField label="Nombre" value={edit.name} onChange={(v) => set("name", v)} required />
            <div className="grid grid-cols-2 gap-3">
              <TextField label="Nombre corto (menú)" value={edit.shortName} onChange={(v) => set("shortName", v)} placeholder={edit.name} />
              <TextField label="Orden" value={edit.sortOrder} onChange={(v) => set("sortOrder", v.replace(/[^\d-]/g, ""))} inputMode="numeric" />
            </div>
            <Field label="Categoría padre">
              {(id) => (
                <Select id={id} value={edit.parentId} onChange={(e) => set("parentId", e.target.value)}>
                  <option value="">Ninguna (principal)</option>
                  {roots.filter((r) => r.id !== edit.id).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </Select>
              )}
            </Field>
            <TextField label="Descripción corta" value={edit.description} onChange={(v) => set("description", v)} multiline={2} />
            <TextField label="Texto de la página" hint="Aparece debajo de los productos. Ideal para SEO: contá qué vendés en esta categoría." value={edit.intro} onChange={(v) => set("intro", v)} multiline={5} />
            <SingleImage label="Imagen" value={edit.imageUrl} onChange={(v) => set("imageUrl", v)} preset="banner" />
            <TextField label="Título para Google" value={edit.seoTitle} onChange={(v) => set("seoTitle", v)} placeholder={edit.name} />
            <TextField label="Descripción para Google" value={edit.seoDescription} onChange={(v) => set("seoDescription", v)} multiline={2} />
            <TextField label="URL" value={edit.slug} onChange={(v) => set("slug", slugify(v))} placeholder={slugify(edit.name)} />
            <div>
              <p className="mb-2 text-sm font-medium">Preguntas frecuentes de la categoría</p>
              <ListEditor value={edit.faqs as unknown as Record<string, string>[]} onChange={(v) => set("faqs", v as unknown as Faq[])} fields={[{ key: "q", placeholder: "Pregunta" }, { key: "a", placeholder: "Respuesta", multiline: true }]} empty={{ q: "", a: "" }} addLabel="Agregar pregunta" />
            </div>
            <Toggle label="Visible en el sitio" checked={edit.active} onChange={(v) => set("active", v)} />
            <SaveBar
              saving={saving}
              error={error}
              extra={
                edit.id ? (
                  <Button type="button" variant="ghost" className="text-red-600" onClick={() => confirm("¿Eliminar la categoría? Los productos quedan sin categoría.") && start(async () => { await deleteCategory(edit.id!); setEdit(null); router.refresh() })}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                ) : undefined
              }
              label="Guardar"
            />
          </form>
        </Drawer>
      )}
    </>
  )
}

type BrandForm = { id?: string; name: string; slug: string; description: string; logoUrl: string; sortOrder: string }

export function BrandManager({ brands, counts }: { brands: Brand[]; counts: Record<string, number> }) {
  const router = useRouter()
  const [edit, setEdit] = useState<BrandForm | null>(null)
  const [saving, start] = useTransition()
  const [error, setError] = useState("")
  const set = <K extends keyof BrandForm>(k: K, v: BrandForm[K]) => setEdit((e) => (e ? { ...e, [k]: v } : e))
  const open = (b?: Brand) => {
    setError("")
    setEdit(b ? { ...b, sortOrder: String(b.sortOrder) } : { name: "", slug: "", description: "", logoUrl: "", sortOrder: String(brands.length + 1) })
  }
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => open()}><Plus className="h-4 w-4" /> Nueva marca</Button>
      </div>
      {brands.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((b) => (
            <li key={b.id}>
              <button onClick={() => open(b)} className="w-full rounded-xl bg-white p-4 text-left shadow-sm ring-1 ring-zinc-200 hover:ring-zinc-400">
                <span className="block font-semibold">{b.name}</span>
                <span className="block text-xs text-zinc-500">{counts[b.id] ?? 0} productos</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Sin marcas" text="Cada marca tiene su página propia en el sitio." action={<Button onClick={() => open()}>Crear la primera</Button>} />
      )}
      {edit && (
        <Drawer title={edit.id ? "Editar marca" : "Nueva marca"} onClose={() => setEdit(null)}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              start(async () => {
                const r = await saveBrand(edit)
                if (!r.ok) return setError(r.error)
                setEdit(null)
                router.refresh()
              })
            }}
          >
            <TextField label="Nombre" value={edit.name} onChange={(v) => set("name", v)} required />
            <TextField label="Descripción" value={edit.description} onChange={(v) => set("description", v)} multiline={3} />
            <SingleImage label="Logo" value={edit.logoUrl} onChange={(v) => set("logoUrl", v)} preset="logo" />
            <div className="grid grid-cols-2 gap-3">
              <TextField label="URL" value={edit.slug} onChange={(v) => set("slug", slugify(v))} placeholder={slugify(edit.name)} />
              <TextField label="Orden" value={edit.sortOrder} onChange={(v) => set("sortOrder", v.replace(/[^\d-]/g, ""))} inputMode="numeric" />
            </div>
            <SaveBar
              saving={saving}
              error={error}
              label="Guardar"
              extra={edit.id ? <Button type="button" variant="ghost" className="text-red-600" onClick={() => confirm("¿Eliminar la marca?") && start(async () => { await deleteBrand(edit.id!); setEdit(null); router.refresh() })}><Trash2 className="h-4 w-4" /></Button> : undefined}
            />
          </form>
        </Drawer>
      )}
    </>
  )
}
