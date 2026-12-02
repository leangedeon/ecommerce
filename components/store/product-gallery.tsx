"use client"

import Image from "next/image"
import { useState } from "react"
import { Play } from "lucide-react"
import type { Product } from "@/lib/types"
import { cn } from "@/lib/utils"
import { LiteYouTube } from "@/components/store/lite-youtube"

/**
 * Galería de la ficha: fotos con next/image (la primera con prioridad, porque es
 * el LCP de la página) y videos de YouTube diferidos.
 */
export function ProductGallery({ product }: { product: Product }) {
  const images = product.images ?? []
  const videos = product.videos ?? []
  const items = [...images.map((img) => ({ kind: "image" as const, img })), ...videos.map((video) => ({ kind: "video" as const, video }))]
  const [active, setActive] = useState(0)
  const current = items[active]

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-brand bg-surface ring-1 ring-on-ink/10">
        {current?.kind === "image" ? (
          <Image
            src={current.img.src}
            alt={current.img.alt}
            fill
            priority={active === 0}
            sizes="(min-width: 1280px) 720px, (min-width: 1024px) 55vw, 100vw"
            className="object-contain"
          />
        ) : current?.kind === "video" ? (
          <div className="absolute inset-0 grid place-items-center">
            <LiteYouTube id={current.video.youtubeId} title={current.video.title} />
          </div>
        ) : null}
      </div>
      {items.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] md:grid md:grid-cols-5 md:gap-3">
          {items.map((item, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={item.kind === "image" ? `Ver foto: ${item.img.alt}` : `Ver video: ${item.video.title}`}
              aria-pressed={active === i}
              className={cn("relative aspect-[4/3] w-20 shrink-0 md:w-auto overflow-hidden rounded-brand bg-surface ring-1", active === i ? "ring-2 ring-signal" : "ring-on-ink/10 hover:ring-on-ink/30")}
            >
              {item.kind === "image" ? (
                <Image src={item.img.src} alt="" fill sizes="160px" className="object-cover" />
              ) : (
                <>
                  <Image src={`https://i.ytimg.com/vi/${item.video.youtubeId}/mqdefault.jpg`} alt="" fill sizes="160px" className="object-cover opacity-70" />
                  <Play className="absolute inset-0 m-auto h-6 w-6 text-white" aria-hidden="true" />
                </>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
