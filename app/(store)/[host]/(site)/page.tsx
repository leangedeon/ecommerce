import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { storeFromParams, type HostParams } from "@/lib/page"
import { getBrands, getCategories, getFaqs, getPosts, getProducts } from "@/lib/catalog"
import { faqJsonLd } from "@/lib/seo"
import type { HomeSectionId, Product, Store } from "@/lib/types"
import { ProductCard } from "@/components/store/product-card"
import { ProductVisual } from "@/components/store/product-visual"
import { HeroSearch } from "@/components/store/hero-search"
import { FinanceSimulator } from "@/components/store/finance-simulator"
import { CompareBar } from "@/components/store/compare"
import { ButtonLink, Eyebrow, SectionHeading, WhatsappButton } from "@/components/store/ui"
import { FaqList } from "@/components/store/faq-list"
import { JsonLd } from "@/components/store/json-ld"
import { Icon } from "@/components/store/icons"
import { PostCard } from "@/components/store/post-card"
import { Price } from "@/components/store/price"
import { StoreMap } from "@/components/store/store-map"
import { PushBanner } from "@/components/store/push-banner"

export default async function Home({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const [products, categories, brands, faqs, posts] = await Promise.all([
    getProducts(store.id),
    getCategories(store.id),
    getBrands(store.id),
    getFaqs(store.id),
    getPosts(store.id),
  ])
  const { content: c, modules } = store
  const hero = c.hero
  const heroProduct: Product | undefined = products.find((p) => p.slug === hero.productSlug) ?? products.find((p) => p.featured && p.images.length) ?? undefined
  const featured = (products.filter((p) => p.featured).length ? products.filter((p) => p.featured) : products).slice(0, 6)
  const homeFaqs = faqs.slice(0, 6).map((f) => ({ q: f.question, a: f.answer }))
  const topCats = categories.filter((cat) => !cat.parentId)
  const countIn = (id: string) => products.filter((p) => p.categoryId === id || categories.find((x) => x.id === p.categoryId)?.parentId === id).length
  // La segunda categoría con más productos se muestra como sección propia.
  const spotlight = topCats.map((cat) => ({ cat, items: products.filter((p) => p.categoryId === cat.id) })).filter((x) => x.items.length >= 2).sort((a, b) => b.items.length - a.items.length)[1]
  const heroImage = hero.imageUrl || heroProduct?.images[0]?.src

  const sections: Record<HomeSectionId, React.ReactNode> = {
    categories: topCats.length > 0 && (
      <section key="categories" className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-28">
        <SectionHeading eyebrow={c.catalogLabel} title="Todo en un solo lugar" />
        <div className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {topCats.map((cat) => (
            <Link key={cat.id} href={`/${cat.slug}`} className="group relative flex min-h-40 flex-col overflow-hidden rounded-brand bg-surface p-6 ring-1 ring-line transition-colors hover:bg-ink hover:text-on-ink md:p-7">
              {cat.imageUrl && <Image src={cat.imageUrl} alt="" fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover opacity-15 transition-opacity group-hover:opacity-30" />}
              <h3 className="relative font-display text-2xl font-bold md:text-3xl">{cat.name}</h3>
              {cat.description && <p className="relative mt-2 line-clamp-2 text-sm text-muted group-hover:text-on-ink/60">{cat.description}</p>}
              <div className="relative mt-auto flex items-center justify-between pt-6 text-sm font-semibold">
                <span>{countIn(cat.id)} {countIn(cat.id) === 1 ? "producto" : "productos"}</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    ),
    featured: featured.length > 0 && (
      <section key="featured" className="bg-surface py-14 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <SectionHeading
            eyebrow="Destacados"
            title={c.featuredTitle}
            lead={c.featuredLead || undefined}
            action={<ButtonLink href="/productos" variant="ghost">Ver todo <ArrowRight className="h-4 w-4" /></ButtonLink>}
          />
          <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {featured.map((p) => <ProductCard key={p.id} product={p} compare={modules.compare} />)}
          </div>
        </div>
      </section>
    ),
    pillars: c.pillars.length > 0 && (
      <section key="pillars" className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-28">
        <SectionHeading eyebrow="Por qué elegirnos" title={c.pillarsTitle} />
        <div className="grid gap-px overflow-hidden rounded-brand bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-4">
          {c.pillars.map((p) => (
            <div key={p.title} className="bg-surface p-6 md:p-7">
              <Icon name={p.icon} className="h-7 w-7 text-signal-strong" />
              <h3 className="mt-5 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted">{p.text}</p>
            </div>
          ))}
        </div>
      </section>
    ),
    brands: modules.brands && brands.length > 2 && (
      <section key="brands" aria-label="Marcas" className="overflow-hidden border-y border-line bg-paper py-8">
        <div className="flex w-max animate-marquee gap-12 pr-12 md:gap-16 md:pr-16">
          {[...brands, ...brands].map((b, i) => (
            <Link key={i} href={`/marcas/${b.slug}`} tabIndex={i >= brands.length ? -1 : undefined} aria-hidden={i >= brands.length || undefined} className="font-display text-3xl font-bold text-steel hover:text-text md:text-4xl">
              {b.name}
            </Link>
          ))}
        </div>
      </section>
    ),
    byCategory: spotlight && (
      <section key="byCategory" className="bg-surface py-14 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <SectionHeading
            eyebrow={spotlight.cat.name}
            title={spotlight.cat.description || spotlight.cat.name}
            action={<ButtonLink href={`/${spotlight.cat.slug}`} variant="ghost">Ver {spotlight.cat.shortName.toLowerCase()} <ArrowRight className="h-4 w-4" /></ButtonLink>}
          />
          <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
            {spotlight.items.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} compare={modules.compare} />)}
          </div>
        </div>
      </section>
    ),
    finance: modules.finance && (
      <section key="finance" className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-28">
        <SectionHeading eyebrow="Financiación" title="Calculá tu cuota" lead="Simulá en segundos y pedí la aprobación por WhatsApp." />
        <FinanceSimulator />
      </section>
    ),
    guides: modules.guides && posts.length > 0 && (
      <section key="guides" className="bg-surface py-14 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <SectionHeading eyebrow="Guías" title="Antes de comprar, informate" action={<ButtonLink href="/guias" variant="ghost">Ver todas <ArrowRight className="h-4 w-4" /></ButtonLink>} />
          <div className="grid gap-4 md:grid-cols-3 md:gap-6">
            {posts.slice(0, 3).map((g) => <PostCard key={g.id} post={g} />)}
          </div>
        </div>
      </section>
    ),
    faq: modules.faq && homeFaqs.length > 0 && (
      <section key="faq" className="mx-auto max-w-4xl px-4 py-14 md:px-6 md:py-28">
        <JsonLd data={faqJsonLd(homeFaqs)} />
        <SectionHeading eyebrow="Preguntas frecuentes" title="Lo que más nos preguntan" action={<ButtonLink href="/preguntas-frecuentes" variant="ghost">Ver todas <ArrowRight className="h-4 w-4" /></ButtonLink>} />
        <FaqList items={homeFaqs} />
      </section>
    ),
    about: c.about.body && (
      <section key="about" className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:px-6 md:py-28 lg:grid-cols-2">
        <SectionHeading eyebrow="Nosotros" title={c.about.title} />
        <div className="space-y-4 text-lg text-muted">
          {c.about.body.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
          <ButtonLink href="/empresa" variant="ghost" className="mt-2">Conocenos <ArrowRight className="h-4 w-4" /></ButtonLink>
        </div>
      </section>
    ),
    cta: (
      <section key="cta" className="bg-signal">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 md:flex-row md:items-center md:gap-8 md:px-6 md:py-16">
          <div>
            <h2 className="font-display text-4xl font-bold leading-[0.95] text-signal-ink md:text-6xl">{c.cta.title}</h2>
            {c.cta.text && <p className="mt-3 text-signal-ink/75">{c.cta.text}</p>}
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink href="/contacto" variant="dark">Enviar consulta</ButtonLink>
            {store.contact.whatsapp && <WhatsappButton>{c.cta.button}</WhatsappButton>}
          </div>
        </div>
      </section>
    ),
  }

  return (
    <>
      {store.branding.heroStyle === "simple" ? (
        <SimpleHero store={store} />
      ) : store.branding.heroStyle === "full" && heroImage ? (
        <FullHero store={store} image={heroImage} product={heroProduct} />
      ) : (
        <SplitHero store={store} image={heroImage} product={heroProduct} />
      )}

      {store.push && <PushBanner />}

      {c.homeSections.map((id) => sections[id])}

      <StoreMap store={store} />

      {modules.compare && <CompareBar />}
    </>
  )
}

type HeroProps = { store: Store; image?: string; product?: Product }

function HeroStats({ stats }: { stats: Store["content"]["stats"] }) {
  if (!stats.length) return null
  return (
    <div className="relative border-t border-on-ink/10">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 px-4 md:grid-cols-4 md:px-6">
        {stats.map((s, i) => (
          <div key={s.label} className={`flex flex-col-reverse py-5 md:py-8 ${i > 0 ? "md:border-l md:border-on-ink/10 md:pl-8" : ""}`}>
            <dt className="text-sm text-on-ink/55">{s.label}</dt>
            <dd className="font-display text-3xl font-bold text-on-ink md:text-5xl">{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function HeroChips({ chips, center }: { chips: string[]; center?: boolean }) {
  if (!chips.length) return null
  return (
    <div className={`mt-5 flex flex-wrap gap-2 text-sm ${center ? "justify-center" : ""}`}>
      {chips.map((t) => (
        <Link key={t} href={`/productos?q=${encodeURIComponent(t.split(" ")[0])}`} className="flex min-h-9 items-center rounded-full border border-on-ink/15 px-3 text-on-ink/70 hover:border-signal hover:text-on-ink">
          {t}
        </Link>
      ))}
    </div>
  )
}

/** Plan Esencial: texto centrado sobre la plantilla clara, sin foto. */
function SimpleHero({ store }: { store: Store }) {
  const { hero } = store.content
  return (
    <section className="border-b border-line bg-ink text-on-ink">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-14 text-center md:py-24">
        {hero.eyebrow && <Eyebrow className="text-on-ink/60">{hero.eyebrow}</Eyebrow>}
        <h1 className="mt-4 text-balance font-display text-4xl font-bold leading-tight tracking-tight md:text-6xl">
          {hero.title}
          {hero.highlight && <> <span className="text-signal-strong">{hero.highlight}</span></>}
        </h1>
        {hero.lead && <p className="mt-5 max-w-xl text-base text-on-ink/70 md:text-lg">{hero.lead}</p>}
        {store.modules.search ? (
          <div className="mt-8 w-full max-w-xl text-left">
            <HeroSearch />
          </div>
        ) : (
          <ButtonLink href="/productos" className="mt-8">Ver productos <ArrowRight className="h-4 w-4" /></ButtonLink>
        )}
        <HeroChips chips={hero.chips} center />
      </div>
    </section>
  )
}

/** Plan Premium (opcional): la foto ocupa toda la portada y el texto va encima. */
function FullHero({ store, image, product }: HeroProps & { image: string }) {
  const { hero, stats } = store.content
  return (
    <section className="relative overflow-hidden bg-ink text-on-ink">
      <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/10 lg:bg-gradient-to-r lg:from-ink lg:via-ink/75 lg:to-ink/10" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      <div className="relative mx-auto flex min-h-[78svh] max-w-7xl flex-col justify-end px-4 pb-12 pt-24 md:px-6 lg:min-h-[86svh] lg:pb-20">
        <div className="max-w-2xl">
          {hero.eyebrow && <Eyebrow className="text-on-ink/70">{hero.eyebrow}</Eyebrow>}
          <h1 className="mt-5 text-balance font-display text-5xl font-bold leading-[0.9] tracking-tight sm:text-7xl xl:text-8xl">
            {hero.title}
            {hero.highlight && <> <span className="text-signal">{hero.highlight}</span></>}
          </h1>
          {hero.lead && <p className="mt-6 max-w-lg text-base text-on-ink/80 md:text-lg">{hero.lead}</p>}
          {store.modules.search && (
            <div className="mt-8">
              <HeroSearch />
            </div>
          )}
          <HeroChips chips={hero.chips} />
        </div>
        {product && (
          <Link href={`/productos/${product.slug}`} className="group mt-10 flex max-w-sm items-center gap-4 self-start rounded-brand bg-ink/70 p-3 pr-5 ring-1 ring-on-ink/15 backdrop-blur lg:absolute lg:bottom-20 lg:right-6 lg:mt-0">
            {product.images[0] && (
              <span className="relative block h-16 w-16 shrink-0 overflow-hidden rounded-brand">
                <Image src={product.images[0].src} alt="" fill sizes="64px" className="object-cover" />
              </span>
            )}
            <span className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-signal">{product.badge || "Destacado"}</span>
              <span className="block truncate font-display text-lg font-bold">{product.name}</span>
              <Price product={product} size="sm" onDark />
            </span>
            <ArrowRight className="ml-auto h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        )}
      </div>
      <HeroStats stats={stats} />
    </section>
  )
}

/** Texto + foto (Profesional; en Premium con grilla técnica y brillo de marca). */
function SplitHero({ store, image, product }: HeroProps) {
  const { content: c, modules } = store
  const hero = c.hero
  return (
  <section className="relative overflow-hidden bg-ink blueprint-grid text-on-ink">
    <div className="fx-glow absolute inset-0 bg-[radial-gradient(ellipse_at_80%_40%,color-mix(in_oklab,var(--signal)_18%,transparent),transparent_55%)]" />
    <div className={`relative mx-auto grid max-w-7xl gap-10 px-4 pb-14 pt-10 md:px-6 lg:pb-28 lg:pt-20 [&>*]:min-w-0 ${image || product ? "lg:grid-cols-[1.1fr_1fr]" : ""}`}>
      <div>
        {hero.eyebrow && <Eyebrow className="text-on-ink/60">{hero.eyebrow}</Eyebrow>}
        <h1 className="mt-5 text-balance font-display text-5xl font-bold leading-[0.9] tracking-tight sm:text-7xl lg:text-7xl xl:text-8xl">
          {hero.title}
          {hero.highlight && (
            <>
              {" "}
              <span className="text-signal">{hero.highlight}</span>
            </>
          )}
        </h1>
        {hero.lead && <p className="mt-6 max-w-lg text-base text-on-ink/70 md:text-lg">{hero.lead}</p>}
        {modules.search && (
          <div className="mt-8">
            <HeroSearch />
          </div>
        )}
        <HeroChips chips={hero.chips} />
      </div>

      {(image || product) && (
        <div className="relative animate-rise [animation-delay:150ms]">
          <Link href={product ? `/productos/${product.slug}` : "/productos"} className="group relative block overflow-hidden rounded-brand ring-1 ring-on-ink/10">
            {image ? (
              <div className="relative aspect-[5/4]">
                <Image src={image} alt={product?.name ?? store.name} fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
              </div>
            ) : (
              <ProductVisual product={product!} size="lg" className="aspect-[5/4]" />
            )}
            {product && (
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-ink via-ink/80 to-transparent p-5 pt-20 md:p-6">
                <div>
                  {product.badge && <span className="rounded-sm bg-signal px-2 py-1 text-[11px] font-bold uppercase text-signal-ink">{product.badge}</span>}
                  <div className="mt-3 font-display text-2xl font-bold md:text-3xl">{product.name}</div>
                  <div className="text-sm text-on-ink/60">{product.specs.slice(0, 2).map((s) => s.value).join(" · ")}</div>
                  <div className="mt-1 text-on-ink"><Price product={product} size="sm" onDark /></div>
                </div>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-on-ink text-ink transition-transform group-hover:rotate-[-45deg]">
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            )}
          </Link>
        </div>
      )}
    </div>

    <HeroStats stats={c.stats} />
  </section>
  )
}
