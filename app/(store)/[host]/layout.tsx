import type React from "react"
import type { Metadata, Viewport } from "next"
import "../../globals.css"
import { storeFromParams, type HostParams } from "@/lib/page"
import { themeCss } from "@/lib/theme"
import { fontFor } from "@/lib/fonts"
import { StoreProvider } from "@/components/store/store-context"

/**
 * Layout raíz de cada tienda: tema (colores y tipografía de la marca) y
 * metadata base. Cada tienda se renderiza de forma estática bajo demanda (ISR)
 * y se invalida al guardar cambios desde el admin.
 */

export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: HostParams }): Promise<Metadata> {
  const store = await storeFromParams(params)
  const { seo } = store
  const title = seo.title || store.name
  const noindex = seo.noindex || store.status !== "active"
  return {
    metadataBase: new URL(store.url),
    title: { default: title, template: seo.titleTemplate },
    description: seo.description,
    applicationName: store.name,
    keywords: seo.keywords,
    authors: [{ name: store.legalName, url: store.url }],
    creator: store.legalName,
    publisher: store.legalName,
    alternates: { canonical: "/" },
    formatDetection: { telephone: true, address: true, email: true },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    openGraph: { title, description: seo.description, url: "/", siteName: store.name, locale: seo.locale, type: "website", images: [{ url: seo.ogImageUrl || "/share-image", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description: seo.description },
    icons: { icon: [{ url: "/brand-icon", type: "image/png" }], apple: "/brand-apple-icon" },
    manifest: "/manifest.webmanifest",
    verification: {
      google: seo.googleVerification || undefined,
      other: seo.bingVerification ? { "msvalidate.01": seo.bingVerification } : undefined,
    },
  }
}

export async function generateViewport({ params }: { params: HostParams }): Promise<Viewport> {
  const store = await storeFromParams(params)
  return { width: "device-width", initialScale: 1, themeColor: store.branding.colors.dark, viewportFit: "cover" }
}

export default async function StoreRootLayout({ children, params }: { children: React.ReactNode; params: HostParams }) {
  const store = await storeFromParams(params)
  const font = fontFor(store.branding.font)
  return (
    <html lang={store.seo.locale.replace("_", "-")}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: `${themeCss(store.branding)}:root{--font-display-family:${font.family}}` }} />
      </head>
      <body data-ph={store.branding.placeholder} data-fx={store.effects ? "on" : "off"} className={`${font.className} font-sans antialiased`}>
        <StoreProvider store={store}>{children}</StoreProvider>
      </body>
    </html>
  )
}
