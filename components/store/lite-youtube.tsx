"use client"

import Image from "next/image"
import { useState } from "react"
import { Play } from "lucide-react"

/**
 * Video de YouTube "diferido": muestra la miniatura y carga el reproductor (~1 MB
 * de JS de YouTube) recién al hacer clic. Usa youtube-nocookie para no dejar
 * cookies de seguimiento hasta que la persona decide reproducir.
 */
export function LiteYouTube({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false)

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="aspect-video w-full rounded-brand"
      />
    )
  }

  return (
    <button onClick={() => setPlaying(true)} className="group relative block aspect-video w-full overflow-hidden rounded-brand bg-ink" aria-label={`Reproducir video: ${title}`}>
      <Image src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover opacity-80 transition-opacity group-hover:opacity-100" />
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-signal text-signal-ink shadow-xl transition-transform group-hover:scale-110">
          <Play className="ml-1 h-7 w-7" aria-hidden="true" />
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink to-transparent p-4 text-left text-sm font-semibold text-white">{title}</span>
    </button>
  )
}
