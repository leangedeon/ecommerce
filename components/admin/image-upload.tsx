"use client"

import Image from "next/image"
import { useRef, useState } from "react"
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from "lucide-react"
import type { ProductImage } from "@/lib/types"

type Preset = "product" | "logo" | "icon" | "banner"

async function upload(file: File, preset: Preset, storeId?: string) {
  const fd = new FormData()
  fd.append("file", file)
  fd.append("preset", preset)
  if (storeId) fd.append("storeId", storeId)
  const res = await fetch("/api/upload", { method: "POST", body: fd })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? "No se pudo subir la imagen")
  return data as { url: string; width?: number; height?: number }
}

/** Una imagen (logo, favicon, portada). Se convierte a WebP en el servidor. */
export function SingleImage({
  value,
  onChange,
  preset,
  storeId,
  label,
  hint,
  dark,
}: {
  value: string
  onChange: (url: string, dims?: { width?: number; height?: number }) => void
  preset: Preset
  storeId?: string
  label: string
  hint?: string
  dark?: boolean
}) {
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  return (
    <div>
      <p className="text-sm font-medium text-zinc-800">{label}</p>
      <div className="mt-1.5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => ref.current?.click()}
          className={`relative grid h-24 w-36 shrink-0 place-items-center overflow-hidden rounded-lg ring-1 ring-zinc-300 hover:ring-zinc-500 ${dark ? "bg-zinc-900" : "bg-zinc-50"}`}
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin text-zinc-400" /> : value ? <Image src={value} alt="" fill sizes="144px" className="object-contain p-2" /> : <ImagePlus className="h-6 w-6 text-zinc-400" />}
        </button>
        <div className="space-y-1 text-sm">
          <button type="button" onClick={() => ref.current?.click()} className="block min-h-9 font-semibold text-zinc-900 underline-offset-2 hover:underline">
            {value ? "Cambiar" : "Subir imagen"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="block min-h-9 text-red-600 hover:underline">
              Quitar
            </button>
          )}
          {hint && <p className="text-xs text-zinc-500">{hint}</p>}
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ""
          if (!file) return
          setBusy(true)
          setError("")
          try {
            const r = await upload(file, preset, storeId)
            onChange(r.url, { width: r.width, height: r.height })
          } catch (err) {
            setError((err as Error).message)
          } finally {
            setBusy(false)
          }
        }}
      />
    </div>
  )
}

/** Galería de producto: varias fotos, reordenables, con texto alternativo (SEO y accesibilidad). */
export function Gallery({ value, onChange, storeId, altBase }: { value: ProductImage[]; onChange: (v: ProductImage[]) => void; storeId?: string; altBase: string }) {
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(0)
  const [error, setError] = useState("")
  const move = (i: number, d: number) => {
    const next = [...value]
    const [it] = next.splice(i, 1)
    next.splice(i + d, 0, it)
    onChange(next)
  }
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {value.map((img, i) => (
          <div key={img.src} className="overflow-hidden rounded-lg bg-zinc-50 ring-1 ring-zinc-200">
            <div className="relative aspect-[4/3]">
              <Image src={img.src} alt="" fill sizes="200px" className="object-cover" />
              {i === 0 && <span className="absolute left-2 top-2 rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] font-bold text-white">PRINCIPAL</span>}
            </div>
            <div className="space-y-1.5 p-2">
              <input
                value={img.alt}
                onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))}
                placeholder="Descripción de la foto"
                aria-label="Texto alternativo"
                className="h-9 w-full rounded bg-white px-2 text-sm ring-1 ring-zinc-200"
              />
              <div className="flex justify-between">
                <div className="flex">
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Mover a la izquierda" className="grid h-9 w-9 place-items-center rounded text-zinc-600 hover:bg-zinc-100 disabled:opacity-30">
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Mover a la derecha" className="grid h-9 w-9 place-items-center rounded text-zinc-600 hover:bg-zinc-100 disabled:opacity-30">
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Quitar foto" className="grid h-9 w-9 place-items-center rounded text-red-600 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => ref.current?.click()} className="grid aspect-[4/3] place-items-center rounded-lg border-2 border-dashed border-zinc-300 text-sm text-zinc-500 hover:border-zinc-500 hover:text-zinc-800">
          {busy ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Subiendo {busy}…
            </span>
          ) : (
            <span className="flex flex-col items-center gap-1">
              <ImagePlus className="h-6 w-6" /> Agregar fotos
            </span>
          )}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <input
        ref={ref}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/avif"
        className="hidden"
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])]
          e.target.value = ""
          if (!files.length) return
          setError("")
          setBusy(files.length)
          const added: ProductImage[] = []
          for (const f of files) {
            try {
              const r = await upload(f, "product", storeId)
              added.push({ src: r.url, alt: altBase, width: r.width, height: r.height })
            } catch (err) {
              setError((err as Error).message)
            }
            setBusy((n) => n - 1)
          }
          onChange([...value, ...added])
        }}
      />
    </div>
  )
}
