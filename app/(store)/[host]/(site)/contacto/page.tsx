import { Clock, Mail, MapPin, Phone } from "lucide-react"
import { storeFromParams, type HostParams } from "@/lib/page"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/store/page-hero"
import { ContactForm } from "@/components/store/contact-form"
import { WhatsappButton } from "@/components/store/ui"
import { StoreMap } from "@/components/store/store-map"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, { title: "Contacto", description: `Contactá a ${store.name}: WhatsApp, teléfono, email y formulario de consulta.`, path: "/contacto" })
}

export default async function ContactPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const { contact } = store
  return (
    <>
      <PageHero store={store} path="/contacto" crumbs={[{ name: "Contacto" }]} title="Hablemos" lead="Respondemos todas las consultas en el día hábil." />
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:px-6 md:py-16 lg:grid-cols-[1fr_360px] lg:gap-10">
        <ContactForm />
        <aside className="space-y-4">
          {contact.whatsapp && (
            <div className="rounded-brand bg-ink p-6 text-on-ink">
              <p className="font-display text-2xl font-bold">¿Preferís WhatsApp?</p>
              <p className="mt-1 text-sm text-on-ink/70">{contact.whatsappDisplay}</p>
              <WhatsappButton className="mt-4 w-full">Escribinos</WhatsappButton>
            </div>
          )}
          <ul className="space-y-3 rounded-brand bg-surface p-6 text-sm ring-1 ring-line">
            {contact.phoneDisplay && <li><a href={`tel:${contact.phone}`} className="flex min-h-6 gap-2"><Phone className="h-4 w-4 text-signal-strong" aria-hidden="true" /> {contact.phoneDisplay}</a></li>}
            {contact.email && <li><a href={`mailto:${contact.email}`} className="flex min-h-6 gap-2 break-all"><Mail className="h-4 w-4 shrink-0 text-signal-strong" aria-hidden="true" /> {contact.email}</a></li>}
            {contact.street && <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-signal-strong" aria-hidden="true" /> {contact.street}, {contact.city}</li>}
            {contact.hours && <li className="flex gap-2"><Clock className="h-4 w-4 shrink-0 text-signal-strong" aria-hidden="true" /> {contact.hours}</li>}
          </ul>
        </aside>
      </section>
      <StoreMap store={store} />
    </>
  )
}
