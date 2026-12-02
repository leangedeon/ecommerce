import Link from "next/link"
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from "lucide-react"
import type { Category, Store } from "@/lib/types"
import { Logo } from "@/components/store/logo"
import { CookieSettingsLink } from "@/components/store/cookie-settings-link"
import { AfipDataFiscal } from "@/components/store/afip-data-fiscal"

const socialIcons = { instagram: Instagram, facebook: Facebook, youtube: Youtube, linkedin: Linkedin } as const

export function Footer({ store, categories }: { store: Store; categories: Category[] }) {
  const { contact, content, modules } = store
  const columns = [
    {
      title: content.catalogLabel,
      links: [{ name: "Ver todo", href: "/productos" }, ...categories.filter((c) => !c.parentId).slice(0, 6).map((c) => ({ name: c.name, href: `/${c.slug}` }))],
    },
    {
      title: "Ayuda",
      links: [
        modules.compare && { name: "Comparar productos", href: "/comparar" },
        modules.guides && { name: "Guías", href: "/guias" },
        modules.faq && { name: "Preguntas frecuentes", href: "/preguntas-frecuentes" },
        modules.accounts && { name: "Mi cuenta", href: "/cuenta" },
        { name: "Contacto", href: "/contacto" },
      ].filter(Boolean) as { name: string; href: string }[],
    },
    { title: "Empresa", links: [{ name: "Quiénes somos", href: "/empresa" }, { name: "Contacto", href: "/contacto" }] },
  ]
  const address = [contact.street, contact.city].filter(Boolean).join(", ")
  const socials = (Object.keys(socialIcons) as (keyof typeof socialIcons)[]).filter((k) => contact.social[k])

  return (
    <footer className="bg-ink text-on-ink/70">
      <div className="brand-stripes h-2" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 md:gap-12 md:px-6 md:py-16 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo store={store} />
          {(content.footerText || store.seo.description) && <p className="mt-4 max-w-sm text-sm">{content.footerText || store.seo.description}</p>}
          <ul className="mt-6 space-y-2 text-sm">
            {address && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" /> {address}
              </li>
            )}
            {contact.phoneDisplay && (
              <li>
                <a href={`tel:${contact.phone}`} className="flex min-h-6 items-center gap-2 hover:text-on-ink">
                  <Phone className="h-4 w-4 text-signal" aria-hidden="true" /> {contact.phoneDisplay}
                </a>
              </li>
            )}
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className="flex min-h-6 items-center gap-2 break-all hover:text-on-ink">
                  <Mail className="h-4 w-4 shrink-0 text-signal" aria-hidden="true" /> {contact.email}
                </a>
              </li>
            )}
          </ul>
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-2">
              {socials.map((k) => {
                const Icon = socialIcons[k]
                return (
                  <li key={k}>
                    <a href={contact.social[k]} target="_blank" rel="noopener" aria-label={k} className="grid h-10 w-10 place-items-center rounded-brand bg-on-ink/5 hover:bg-on-ink/10 hover:text-on-ink">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="font-display text-lg font-semibold tracking-wide text-on-ink">{col.title}</h2>
            <ul className="mt-4 space-y-1 text-sm">
              {col.links.map((l) => (
                <li key={l.href + l.name}>
                  <Link href={l.href} className="flex min-h-8 items-center hover:text-signal">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-on-ink/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 pb-24 text-xs md:flex-row md:items-center md:justify-between md:px-6 md:pb-6">
          <div className="space-y-2">
            <p>
              © {new Date().getFullYear()} {store.legalName}
              {contact.cuit && <> · CUIT {contact.cuit}</>}
            </p>
            <nav aria-label="Legales" className="flex flex-wrap gap-x-4 gap-y-2">
              <Link href="/privacidad" className="hover:text-on-ink">Privacidad</Link>
              <Link href="/terminos" className="hover:text-on-ink">Términos y condiciones</Link>
              {modules.consentBanner && <CookieSettingsLink className="hover:text-on-ink" label="Configurar cookies" />}
              <a href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario" target="_blank" rel="noopener" className="hover:text-on-ink">
                Defensa de las y los consumidores. Para reclamos ingrese aquí
              </a>
            </nav>
          </div>
          <AfipDataFiscal url={contact.afipDataFiscalUrl} />
        </div>
      </div>
    </footer>
  )
}
