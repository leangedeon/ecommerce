/** Vista previa del resultado en Google, para que el cliente vea cómo queda. */
export function SeoPreview({ url, title, description }: { url: string; title: string; description: string }) {
  const t = title.length > 60 ? `${title.slice(0, 58)}…` : title
  const d = description.length > 158 ? `${description.slice(0, 156)}…` : description
  return (
    <div className="rounded-lg bg-white p-4 ring-1 ring-zinc-200">
      <p className="truncate text-xs text-zinc-600">{url}</p>
      <p className="mt-1 text-lg leading-snug text-[#1a0dab]">{t || "Título de la página"}</p>
      <p className="mt-1 text-sm leading-snug text-zinc-600">{d || "La descripción aparece acá. Escribí una frase que invite a hacer clic."}</p>
      <p className="mt-2 text-xs text-zinc-400">
        Título: {title.length}/60 · Descripción: {description.length}/158
      </p>
    </div>
  )
}
