"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { Trash2 } from "lucide-react"
import type { Faq, Post } from "@/lib/types"
import { deletePost, savePost } from "@/lib/actions/store-admin"
import { slugify } from "@/lib/utils"
import { Button, Card, SaveBar, TextField, Toggle } from "@/components/admin/ui"
import { SingleImage } from "@/components/admin/image-upload"
import { ListEditor } from "@/components/admin/list-editor"
import { SeoPreview } from "@/components/admin/seo-preview"

export function PostForm({ post, products, storeUrl }: { post?: Post; products: { slug: string; name: string }[]; storeUrl: string }) {
  const router = useRouter()
  const [f, setF] = useState({
    id: post?.id,
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    kind: post?.kind ?? "Guía",
    excerpt: post?.excerpt ?? "",
    answer: post?.answer ?? "",
    body: post?.body ?? "",
    coverUrl: post?.coverUrl ?? "",
    productSlugs: post?.productSlugs ?? [],
    faqs: post?.faqs ?? ([] as Faq[]),
    seoTitle: post?.seoTitle ?? "",
    seoDescription: post?.seoDescription ?? "",
    published: post?.published ?? true,
  })
  const [saving, start] = useTransition()
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => {
    setF((x) => ({ ...x, [k]: v }))
    setMsg({})
  }
  const slug = f.slug || slugify(f.title)

  return (
    <form
      className="grid gap-6 lg:grid-cols-[1fr_320px] [&>*]:min-w-0"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const r = await savePost(f)
          if (!r.ok) return setMsg({ error: r.error })
          setMsg({ ok: "Guardado" })
          if (!f.id && r.data) router.replace(`/admin/guias/${(r.data as { id: string }).id}`)
          else router.refresh()
        })
      }}
    >
      <div className="space-y-6">
        <Card>
          <div className="space-y-4">
            <TextField label="Título" value={f.title} onChange={(v) => set("title", v)} required />
            <TextField label="Bajada" hint="Resumen de 1-2 líneas." value={f.excerpt} onChange={(v) => set("excerpt", v)} multiline={2} />
            <TextField label="Respuesta corta" hint="La respuesta directa a la pregunta del título. Es lo que citan Google y las IA." value={f.answer} onChange={(v) => set("answer", v)} multiline={3} />
            <TextField
              label="Contenido"
              hint={<>Formato: <code>## Título</code>, <code>### Subtítulo</code>, <code>- lista</code>, <code>1. lista</code>, <code>**negrita**</code>, <code>&gt; destacado</code>, tablas con <code>| a | b |</code>. Separá bloques con una línea en blanco.</>}
              value={f.body}
              onChange={(v) => set("body", v)}
              multiline={18}
            />
          </div>
        </Card>
        <Card title="Preguntas frecuentes de la guía">
          <ListEditor value={f.faqs as unknown as Record<string, string>[]} onChange={(v) => set("faqs", v as unknown as Faq[])} fields={[{ key: "q", placeholder: "Pregunta" }, { key: "a", placeholder: "Respuesta", multiline: true }]} empty={{ q: "", a: "" }} addLabel="Agregar pregunta" />
        </Card>
        <Card title="Google (SEO)">
          <div className="space-y-4">
            <TextField label="Título para Google" value={f.seoTitle} onChange={(v) => set("seoTitle", v)} placeholder={f.title} />
            <TextField label="Descripción para Google" value={f.seoDescription} onChange={(v) => set("seoDescription", v)} placeholder={f.excerpt} multiline={2} />
            <TextField label="URL" value={f.slug} onChange={(v) => set("slug", slugify(v))} placeholder={slugify(f.title)} />
            <SeoPreview url={`${storeUrl.replace(/^https?:\/\//, "")} › guias › ${slug}`} title={f.seoTitle || f.title} description={f.seoDescription || f.excerpt} />
          </div>
        </Card>
      </div>
      <div className="space-y-6">
        <Card title="Publicación">
          <Toggle label="Publicada" checked={f.published} onChange={(v) => set("published", v)} />
          <div className="mt-3">
            <TextField label="Tipo" value={f.kind} onChange={(v) => set("kind", v)} placeholder="Guía, Comparativa, Checklist…" />
          </div>
        </Card>
        <Card title="Portada">
          <SingleImage label="Imagen" value={f.coverUrl} onChange={(v) => set("coverUrl", v)} preset="banner" />
        </Card>
        <Card title="Productos relacionados" description="Se muestran al final de la guía.">
          <div className="max-h-64 space-y-1 overflow-y-auto">
            {products.map((p) => (
              <label key={p.slug} className="flex min-h-9 items-center gap-2 text-sm">
                <input type="checkbox" className="h-4 w-4" checked={f.productSlugs.includes(p.slug)} onChange={(e) => set("productSlugs", e.target.checked ? [...f.productSlugs, p.slug] : f.productSlugs.filter((s) => s !== p.slug))} />
                <span className="truncate">{p.name}</span>
              </label>
            ))}
          </div>
        </Card>
        {f.id && (
          <Button type="button" variant="ghost" className="w-full text-red-600" onClick={() => confirm("¿Eliminar la guía?") && start(async () => { await deletePost(f.id!); router.replace("/admin/guias") })}>
            <Trash2 className="h-4 w-4" /> Eliminar guía
          </Button>
        )}
      </div>
      <div className="lg:col-span-2">
        <SaveBar saving={saving} message={msg.ok} error={msg.error} />
      </div>
    </form>
  )
}
