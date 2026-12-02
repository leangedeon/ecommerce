import Image from "next/image"
import { Clock, Mail, MapPin, Phone } from "lucide-react"
import { storeFromParams, type HostParams } from "@/lib/page"
import { getBrands } from "@/lib/catalog"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/store/page-hero"
import { Icon } from "@/components/store/icons"
import Link from "next/link"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, { title: `Quiénes somos · ${store.name}`, description: store.content.about.body.split("\n")[0] || store.seo.description, path: "/empresa", absoluteTitle: true })
}

export default async function AboutPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const { content: c, contact } = store
  const brands = store.modules.brands ? await getBrands(store.id) : []
  return (
    <>
      <PageHero store={store} path="/empresa" crumbs={[{ name: "Empresa" }]} title={c.about.title} />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-10 md:px-6 md:py-16 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
        <div className="space-y-5 text-lg text-muted">
          {(c.about.body || store.seo.description).split(/\n{2,}/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
          {c.about.imageUrl && (
            <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-brand">
              <Image src={c.about.imageUrl} alt={store.name} fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
            </div>
          )}
        </div>
        <aside className="h-fit space-y-4 rounded-brand bg-surface p-6 ring-1 ring-line">
          <h2 className="font-display text-2xl font-bold">Dónde estamos</h2>
          <ul className="space-y-3 text-sm">
            {contact.street && <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-signal-strong" aria-hidden="true" /> {contact.street}, {contact.city}</li>}
            {contact.hours && <li className="flex gap-2"><Clock className="h-4 w-4 shrink-0 text-signal-strong" aria-hidden="true" /> {contact.hours}</li>}
            {contact.phoneDisplay && <li><a href={`tel:${contact.phone}`} className="flex gap-2"><Phone className="h-4 w-4 text-signal-strong" aria-hidden="true" /> {contact.phoneDisplay}</a></li>}
            {contact.email && <li><a href={`mailto:${contact.email}`} className="flex gap-2 break-all"><Mail className="h-4 w-4 shrink-0 text-signal-strong" aria-hidden="true" /> {contact.email}</a></li>}
          </ul>
          {contact.mapsQuery && (
            <a href={contact.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.mapsQuery)}`} target="_blank" rel="noopener" className="inline-flex h-11 items-center rounded-brand bg-ink px-4 text-sm font-semibold text-on-ink">
              Cómo llegar
            </a>
          )}
        </aside>
      </section>
      {c.pillars.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12 md:px-6 md:pb-20">
          <div className="grid gap-px overflow-hidden rounded-brand bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-4">
            {c.pillars.map((p) => (
              <div key={p.title} className="bg-surface p-6">
                <Icon name={p.icon} className="h-7 w-7 text-signal-strong" />
                <h3 className="mt-4 font-semibold">{p.title}</h3>
                <p className="mt-1 text-sm text-muted">{p.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {brands.length > 0 && (
        <section id="marcas" className="bg-surface py-12 md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <h2 className="font-display text-3xl font-bold">Marcas</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {brands.map((b) => (
                <Link key={b.id} href={`/marcas/${b.slug}`} className="rounded-brand bg-paper p-5 ring-1 ring-line hover:ring-text/30">
                  <div className="font-display text-2xl font-bold">{b.name}</div>
                  {b.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{b.description}</p>}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
