import type { Metadata } from "next"
import type { Faq, Post, Product, Store } from "@/lib/types"
import { clampText } from "@/lib/utils"
import { hasPrice } from "@/components/store/price"

/**
 * SEO por tienda: metadata de cada página y datos estructurados schema.org.
 * Todo sale de la configuración de la tienda (nombre, dominio, contacto, SEO),
 * así cada cliente tiene sus propias URLs canónicas, OG y JSON-LD.
 */

export const abs = (store: Store, path = "/") => new URL(path, store.url).toString()
export const ogPath = (kind: "producto" | "guia" | "categoria", slug: string) => `/og/${kind}/${slug}`

export function pageMetadata(
  store: Store,
  { title, description, path, noindex, ogImage, absoluteTitle }: { title: string; description: string; path: string; noindex?: boolean; ogImage?: string; absoluteTitle?: boolean },
): Metadata {
  description = clampText(description || store.seo.description)
  const image = ogImage ?? (store.seo.ogImageUrl || "/share-image")
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url: path, siteName: store.name, locale: store.seo.locale, type: "website", images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  }
}

const ids = (store: Store) => ({ org: abs(store, "/#organization"), biz: abs(store, "/#localbusiness"), web: abs(store, "/#website") })

const realUrl = (u?: string) => !!u && URL.canParse(u) && new URL(u).pathname.length > 1

export function organizationJsonLd(store: Store) {
  const { contact: c, seo } = store
  const id = ids(store)
  const phone = c.phone || undefined
  const logo = store.branding.logoUrl || abs(store, "/brand-icon")
  const hasAddress = !!(c.street || c.city)
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": id.org,
        name: store.name,
        legalName: store.legalName,
        url: store.url,
        logo,
        ...(c.email && { email: c.email }),
        ...(phone && { telephone: phone }),
        description: seo.description,
        sameAs: [...Object.values(c.social).filter(realUrl), ...(c.mapsUrl ? [c.mapsUrl] : [])],
        contactPoint: [
          ...(phone ? [{ "@type": "ContactPoint", contactType: "sales", telephone: phone, areaServed: c.country || "AR", availableLanguage: ["es"] }] : []),
          ...(c.whatsapp ? [{ "@type": "ContactPoint", contactType: "customer support", telephone: `+${c.whatsapp}`, areaServed: c.country || "AR", availableLanguage: ["es"] }] : []),
        ],
        ...(seo.knowsAbout.length && { knowsAbout: seo.knowsAbout }),
      },
      ...(hasAddress
        ? [
            {
              "@type": seo.businessType || "LocalBusiness",
              "@id": id.biz,
              parentOrganization: { "@id": id.org },
              name: store.name,
              image: abs(store, "/share-image"),
              url: store.url,
              ...(phone && { telephone: phone }),
              ...(c.email && { email: c.email }),
              priceRange: seo.priceRange,
              address: { "@type": "PostalAddress", streetAddress: c.street, addressLocality: c.city, addressRegion: c.region, postalCode: c.postalCode, addressCountry: c.country || "AR" },
              ...(c.lat !== null && c.lng !== null && { geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng } }),
              ...(c.mapsUrl && { hasMap: c.mapsUrl }),
            },
          ]
        : []),
      {
        "@type": "WebSite",
        "@id": id.web,
        url: store.url,
        name: store.name,
        inLanguage: store.seo.locale.replace("_", "-"),
        publisher: { "@id": id.org },
        potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: abs(store, "/productos?q={search_term_string}") }, "query-input": "required name=search_term_string" },
      },
    ],
  }
}

export function breadcrumbJsonLd(store: Store, crumbs: { name: string; href?: string }[], currentPath: string) {
  const items = [{ name: "Inicio", href: "/" }, ...crumbs]
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(store, c.href ?? currentPath) })),
  }
}

export function faqJsonLd(faqs: Faq[]) {
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }
}

const availability = { in_stock: "InStock", out_of_stock: "OutOfStock", preorder: "PreOrder", backorder: "BackOrder" } as const
const condition = { new: "NewCondition", used: "UsedCondition", refurbished: "RefurbishedCondition" } as const

export function productJsonLd(store: Store, p: Product) {
  const url = abs(store, `/productos/${p.slug}`)
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.name,
    url,
    image: p.images.length ? p.images.map((i) => i.src) : abs(store, ogPath("producto", p.slug)),
    description: p.description || p.summary || p.name,
    sku: p.sku || p.slug,
    ...(p.model && { mpn: p.model, model: p.model }),
    ...(p.productType && { category: p.productType }),
    ...(p.brand && { brand: { "@type": "Brand", name: p.brand.name } }),
    itemCondition: `https://schema.org/${condition[p.condition]}`,
    ...(p.specs.length && { additionalProperty: p.specs.map((s) => ({ "@type": "PropertyValue", name: s.label, value: s.value })) }),
    ...(p.videos.length && {
      subjectOf: p.videos.map((v) => ({
        "@type": "VideoObject",
        name: v.title,
        description: `${v.title} · ${p.name}`,
        thumbnailUrl: `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`,
        uploadDate: v.uploadDate,
        embedUrl: `https://www.youtube-nocookie.com/embed/${v.youtubeId}`,
      })),
    }),
    // Solo publicamos offers con precio real (Google lo exige para el resultado enriquecido).
    ...(hasPrice(p) && {
      offers: {
        "@type": "Offer",
        url,
        priceCurrency: p.currency,
        price: p.price,
        availability: `https://schema.org/${availability[p.stockStatus]}`,
        itemCondition: `https://schema.org/${condition[p.condition]}`,
        seller: { "@id": ids(store).org },
      },
    }),
  }
}

export function itemListJsonLd(store: Store, name: string, items: Product[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 100).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(store, `/productos/${p.slug}`), name: p.name })),
  }
}

export function articleJsonLd(store: Store, a: Post) {
  const url = abs(store, `/guias/${a.slug}`)
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: a.title,
    description: a.excerpt,
    url,
    mainEntityOfPage: url,
    image: a.coverUrl || abs(store, ogPath("guia", a.slug)),
    datePublished: a.publishedAt,
    dateModified: a.updatedAt,
    articleSection: a.kind,
    inLanguage: store.seo.locale.replace("_", "-"),
    author: { "@type": "Organization", "@id": ids(store).org, name: store.name },
    publisher: { "@id": ids(store).org },
  }
}
