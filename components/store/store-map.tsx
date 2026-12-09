import { Clock, MapPin, Navigation } from "lucide-react"
import type { Store } from "@/lib/types"
import { Eyebrow } from "@/components/store/ui"

/**
 * Mapa de Google con la dirección de la tienda. Usa el embed público de Maps,
 * que no necesita API key. El tamaño lo define el plan (store.mapSize):
 * "compact" va dentro del contenido, junto a la dirección; "wide" ocupa todo el ancho.
 * Sin dirección cargada no se muestra.
 */
export function StoreMap({ store }: { store: Store }) {
  const c = store.contact
  const address = [c.street, c.city].filter(Boolean).join(", ")
  const query = c.mapsQuery || (c.street ? [address, c.region, c.country].filter(Boolean).join(", ") : "")
  if (!query) return null

  const embed = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed&hl=es`
  const directions = c.mapsUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`
  const title = `Mapa con la ubicación de ${store.name}`
  const frame = (className: string) => (
    <iframe src={embed} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className={className} />
  )
  const info = (
    <>
      <Eyebrow>Dónde estamos</Eyebrow>
      <p className="mt-2 flex gap-2 font-display text-xl font-bold md:text-2xl">
        <MapPin className="mt-1 h-5 w-5 shrink-0 text-signal-strong" aria-hidden="true" /> {address || c.mapsQuery}
      </p>
      {c.hours && (
        <p className="mt-3 flex gap-2 text-sm text-muted">
          <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {c.hours}
        </p>
      )}
      <a href={directions} target="_blank" rel="noopener" className="mt-5 inline-flex h-11 items-center gap-2 rounded-brand bg-ink px-4 text-sm font-semibold text-on-ink">
        <Navigation className="h-4 w-4" aria-hidden="true" /> Cómo llegar
      </a>
    </>
  )

  if (store.mapSize === "wide") {
    return (
      <section aria-label="Ubicación" className="relative border-t border-line">
        {frame("block h-[380px] w-full border-0 md:h-[480px] lg:h-[540px]")}
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="relative z-10 -mt-24 mb-10 max-w-sm rounded-brand bg-surface p-6 shadow-xl ring-1 ring-line md:absolute md:bottom-10 md:mb-0 md:mt-0">
            {info}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section aria-label="Ubicación" className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20">
      <div className="grid gap-6 overflow-hidden rounded-brand bg-surface ring-1 ring-line md:grid-cols-[1fr_1.4fr] md:gap-0">
        <div className="p-6 md:p-8">{info}</div>
        {frame("block h-64 w-full border-0 md:h-full md:min-h-72")}
      </div>
    </section>
  )
}
