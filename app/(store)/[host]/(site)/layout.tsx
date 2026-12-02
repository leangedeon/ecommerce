import type React from "react"
import { storeFromParams, type HostParams } from "@/lib/page"
import { getCategories } from "@/lib/catalog"
import { organizationJsonLd } from "@/lib/seo"
import { Header, type NavItem } from "@/components/store/header"
import { Footer } from "@/components/store/footer"
import { Logo } from "@/components/store/logo"
import { WhatsAppWidget } from "@/components/store/whatsapp-widget"
import { JsonLd } from "@/components/store/json-ld"
import { Analytics } from "@/components/store/analytics"
import { ConsentBanner } from "@/components/store/consent-banner"
import { CartProvider } from "@/components/store/cart/cart-context"
import { sellsOnline } from "@/lib/checkout"

/** Estructura común del sitio público. El panel /admin no la usa. */
export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: HostParams }) {
  const store = await storeFromParams(params)
  const categories = await getCategories(store.id)
  const nav: NavItem[] = [
    ...categories.filter((c) => !c.parentId).slice(0, 5).map((c) => ({ name: c.shortName || c.name, href: `/${c.slug}` })),
    ...(categories.length === 0 ? [{ name: store.content.catalogLabel, href: "/productos" }] : []),
    ...(store.modules.guides ? [{ name: "Guías", href: "/guias" }] : []),
    { name: "Empresa", href: "/empresa" },
  ]
  const page = (
    <>
      <JsonLd data={organizationJsonLd(store)} />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-signal focus:px-4 focus:py-2 focus:text-signal-ink">
        Saltar al contenido
      </a>
      <Header nav={nav} logo={<Logo store={store} priority />} />
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <Footer store={store} categories={categories} />
      <WhatsAppWidget />
      <ConsentBanner />
      <Analytics />
    </>
  )
  // El carrito solo existe si la tienda vende online.
  return sellsOnline(store.salesMode) ? <CartProvider>{page}</CartProvider> : page
}
