import Link from "next/link"
import { notFound } from "next/navigation"
import { Check, FileText, PackageCheck, Phone, ShieldCheck, Truck } from "lucide-react"
import { storeFromParams } from "@/lib/page"
import { getProduct, getProducts, relatedProducts } from "@/lib/catalog"
import { breadcrumbJsonLd, ogPath, pageMetadata, productJsonLd } from "@/lib/seo"
import { clampText, stockLabels } from "@/lib/utils"
import { JsonLd } from "@/components/store/json-ld"
import { ProductVisual } from "@/components/store/product-visual"
import { ProductGallery } from "@/components/store/product-gallery"
import { ProductCard } from "@/components/store/product-card"
import { CompareBar, CompareToggle } from "@/components/store/compare"
import { FinanceSimulator } from "@/components/store/finance-simulator"
import { WhatsappButton } from "@/components/store/ui"
import { Breadcrumbs } from "@/components/store/page-hero"
import { Price, hasPrice } from "@/components/store/price"
import { FavoriteButton } from "@/components/store/favorite-button"
import { formatPrice } from "@/lib/utils"
import { canBuy, maxQty } from "@/lib/checkout"
import { AddToCart } from "@/components/store/cart/add-to-cart"

type Params = Promise<{ host: string; slug: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const store = await storeFromParams(params)
  const p = await getProduct(store.id, (await params).slug)
  if (!p) return {}
  const keySpecs = p.specs.slice(0, 2).map((s) => `${s.label} ${s.value}`).join(", ")
  const price = hasPrice(p) ? ` ${formatPrice(p.price!, p.currency)}${p.priceNote ? ` ${p.priceNote}` : ""}.` : ""
  return pageMetadata(store, {
    title: p.seoTitle || [p.name, p.brand?.name].filter(Boolean).join(" "),
    description: p.seoDescription || clampText(`${p.summary || p.name}${keySpecs ? ` ${keySpecs}.` : ""}${price}`),
    path: `/productos/${p.slug}`,
    ogImage: p.images[0]?.src ?? ogPath("producto", p.slug),
  })
}

export default async function ProductPage({ params }: { params: Params }) {
  const store = await storeFromParams(params)
  const product = await getProduct(store.id, (await params).slug)
  if (!product) notFound()
  const related = relatedProducts(await getProducts(store.id), product)
  const { modules, contact, content } = store
  const label = [product.name, product.brand && `(${product.brand.name})`].filter(Boolean).join(" ")
  const crumbs = [
    { name: content.catalogLabel, href: "/productos" },
    ...(product.category ? [{ name: product.category.name, href: `/${product.category.slug}` }] : []),
    { name: product.model || product.name },
  ]
  const contactHref = `/contacto?producto=${encodeURIComponent(label)}&pid=${product.id}`
  const buy = canBuy(product, store.checkout, store.salesMode)

  return (
    <>
      <JsonLd data={productJsonLd(store, product)} />
      <JsonLd data={breadcrumbJsonLd(store, crumbs.slice(0, -1).concat({ name: product.name }), `/productos/${product.slug}`)} />

      <section className="bg-ink text-on-ink" data-wa-product={label} data-wa-product-id={product.id} data-track-section="ficha">
        <div className="mx-auto max-w-7xl px-4 pt-5 md:px-6 md:pt-8">
          <Breadcrumbs crumbs={crumbs} />
        </div>

        <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-12 pt-5 md:px-6 md:pb-16 md:pt-8 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
          <div>
            {product.images.length || product.videos.length ? (
              <ProductGallery product={product} />
            ) : (
              <ProductVisual product={product} size="lg" className="aspect-[4/3] rounded-brand ring-1 ring-on-ink/10" />
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2 text-sm text-on-ink/60">
              {product.brand && (
                <Link href={`/marcas/${product.brand.slug}`} className="font-semibold text-on-ink hover:underline">
                  {product.brand.name}
                </Link>
              )}
              {product.productType && <span>· {product.productType}</span>}
              {product.badge && <span className="ml-auto rounded-sm bg-signal px-2 py-1 text-[11px] font-bold uppercase text-signal-ink">{product.badge}</span>}
            </div>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[0.92] md:text-6xl">{product.name}</h1>
            {product.summary && <p className="mt-4 text-base text-on-ink/70 md:text-lg">{product.summary}</p>}

            {product.specs.length > 0 && (
              <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-brand bg-on-ink/10 sm:grid-cols-3">
                {product.specs.slice(0, 3).map((s, i) => (
                  <div key={s.label} className={`bg-ink-2 p-4 ${i === 2 ? "col-span-2 sm:col-span-1" : ""}`}>
                    <dt className="text-[11px] uppercase tracking-wide text-on-ink/50">{s.label}</dt>
                    <dd className="mt-1 font-display text-xl font-bold md:text-2xl">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {product.highlights.length > 0 && (
              <ul className="mt-6 space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-on-ink/80">
                    <Check className="h-4 w-4 shrink-0 text-signal" aria-hidden="true" /> {h}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-8 rounded-brand bg-on-ink/[0.04] p-5 ring-1 ring-on-ink/10">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                {hasPrice(product) ? (
                  <div>
                    <div className="text-xs uppercase tracking-wide text-on-ink/50">Precio</div>
                    <Price product={product} size="lg" onDark />
                    {buy.ok && product.currency === "USD" && <div className="mt-1 text-sm text-on-ink/70">{formatPrice(buy.price)} en pesos · cotización de la tienda</div>}
                  </div>
                ) : (
                  <div className="text-sm text-on-ink/60">Consultá precio y disponibilidad sin compromiso.</div>
                )}
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${product.stockStatus === "in_stock" ? "bg-ok/20 text-on-ink" : "bg-on-ink/10 text-on-ink/70"}`}>
                  {stockLabels[product.stockStatus]}
                </span>
              </div>
              {buy.ok && (
                <AddToCart
                  className="mb-3"
                  item={{ productId: product.id, slug: product.slug, name: product.name, image: product.images[0]?.src ?? "", price: buy.price, max: maxQty(product, store.checkout) }}
                />
              )}
              <div className="flex flex-col gap-3 sm:flex-row">
                {contact.whatsapp ? (
                  <WhatsappButton text={`Quiero consultar por ${label}.`} className={buy.ok ? "flex-1 !h-11 bg-transparent ring-1 ring-on-ink/20 !text-on-ink" : "flex-1"}>
                    {buy.ok ? "Consultar por WhatsApp" : `${content.quoteLabel} por WhatsApp`}
                  </WhatsappButton>
                ) : buy.ok ? null : (
                  <Link href={contactHref} className="inline-flex h-12 flex-1 items-center justify-center rounded-brand bg-signal px-6 text-sm font-semibold text-signal-ink">
                    {content.quoteLabel}
                  </Link>
                )}
                {contact.phone && (
                  <a href={`tel:${contact.phone}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-brand border border-on-ink/20 px-5 text-sm font-semibold hover:border-on-ink/50">
                    <Phone className="h-4 w-4" aria-hidden="true" /> Llamar
                  </a>
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-on-ink/70">
                <div className="flex flex-wrap items-center gap-x-4">
                  {modules.compare && (
                    <span className="[&_label]:text-on-ink/70 [&_label:hover]:text-on-ink">
                      <CompareToggle slug={product.slug} name={product.name} />
                    </span>
                  )}
                  {modules.accounts && modules.favorites && <FavoriteButton productId={product.id} className="hover:text-on-ink" />}
                </div>
                <Link href={contactHref} className="flex min-h-10 items-center gap-1.5 underline-offset-4 hover:text-on-ink hover:underline">
                  <FileText className="h-4 w-4" aria-hidden="true" /> Consulta por email
                </Link>
              </div>
            </div>

            <ul className="mt-6 grid grid-cols-3 gap-3 text-xs text-on-ink/60">
              {[
                { icon: PackageCheck, t: stockLabels[product.stockStatus] },
                ...(content.shipsNationwide ? [{ icon: Truck, t: "Envíos a todo el país" }] : []),
                { icon: ShieldCheck, t: product.condition === "new" ? "Producto nuevo" : product.condition === "used" ? "Usado verificado" : "Reacondicionado" },
              ].map((b) => (
                <li key={b.t} className="flex flex-col items-start gap-2">
                  <b.icon className="h-5 w-5 text-signal" aria-hidden="true" /> {b.t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {(product.specs.length > 0 || product.description || product.applications.length > 0) && (
        <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:px-6 md:py-20 lg:grid-cols-[1fr_380px] lg:gap-12">
          <div>
            {product.description && (
              <>
                <h2 className="font-display text-3xl font-bold">Descripción</h2>
                <div className="mt-4 space-y-4 text-muted">
                  {product.description.split(/\n{2,}/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
                </div>
              </>
            )}
            {product.specs.length > 0 && (
              <>
                <h2 className={`font-display text-3xl font-bold ${product.description ? "mt-12" : ""}`}>Especificaciones</h2>
                <dl className="mt-6 divide-y divide-line overflow-hidden rounded-brand bg-surface ring-1 ring-line">
                  {product.specs.map((s) => (
                    <div key={s.label} className="grid grid-cols-2 gap-4 px-4 py-3.5 text-sm md:px-5">
                      <dt className="text-muted">{s.label}</dt>
                      <dd className="font-semibold">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </div>
          {product.applications.length > 0 && (
            <div>
              <h2 className="font-display text-3xl font-bold">Ideal para</h2>
              <div className="mt-6 flex flex-wrap gap-2">
                {product.applications.map((a) => (
                  <span key={a} className="rounded-full bg-surface px-4 py-2 text-sm ring-1 ring-line">{a}</span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {modules.finance && hasPrice(product) && (
        <section className="mx-auto max-w-7xl px-4 pb-12 md:px-6 md:pb-20">
          <h2 className="mb-6 font-display text-3xl font-bold">Financiá tu compra</h2>
          <FinanceSimulator initialPrice={product.price!} currency={product.currency} />
        </section>
      )}

      {related.length > 0 && (
        <section className="bg-surface py-12 md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <h2 className="mb-6 font-display text-3xl font-bold md:mb-8">También te puede interesar</h2>
            <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
              {related.map((p) => <ProductCard key={p.id} product={p} compare={modules.compare} />)}
            </div>
          </div>
        </section>
      )}

      {modules.compare && <CompareBar />}
    </>
  )
}
