import type { Metadata } from "next"
import Link from "next/link"
import { BadgePercent,
  ArrowRight, BarChart3, Check, CreditCard, Globe2, LayoutGrid, MessageCircle, Minus, Palette, Search, ShoppingBag, Smartphone, Sparkles, Truck, Users, X,
} from "lucide-react"
import { platform, platformUrl } from "@/lib/platform"
import { storeHostSuffix, storeUrl } from "@/lib/hosts"
import { featureRows, featuredPlan, formatArs, highlights, priceLabel, publicPlans as plans, salesFeatures, selfServePlans } from "@/lib/plan-features"
import { GRACE_DAYS } from "@/lib/billing-rules"
import { landingFonts } from "@/lib/landing-fonts"
import { LandingHeader } from "@/components/landing/header"
import { LandingFooter } from "@/components/landing/footer"
import { HeroVisual } from "@/components/landing/hero-visual"
import { Showcase, type ShowcaseItem } from "@/components/landing/showcase"
import { cn } from "@/lib/utils"

const title = `${platform.name} · Tu tienda online con WhatsApp y Mercado Pago`
const description =
  "Creá la tienda online de tu negocio en minutos: catálogo con tu marca, consultas por WhatsApp y cobros con Mercado Pago. Sin comisiones por venta. Pagás un plan mensual y cancelás cuando quieras."

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  metadataBase: new URL(platformUrl()),
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: { title, description, url: "/", siteName: platform.name, locale: "es_AR", type: "website", images: [{ url: "/landing/lumbre-desktop.webp", width: 1200, height: 617 }] },
  twitter: { card: "summary_large_image", title, description },
  icons: { icon: "/icon.svg" },
}

const rubros = ["Indumentaria", "Muebles y deco", "Pet shops", "Maquinaria", "Outdoor", "Ferretería", "Repuestos", "Cosmética", "Electro", "Regalería", "Bebidas", "Librería", "Bicicletas", "Jardín"]

const faqs = [
  { q: "¿Necesito saber de diseño o de programación?", a: "No. Elegís tu logo, tu color y cargás productos desde el panel, también desde el celular. La tienda se arma sola con un diseño profesional, rápido y adaptado a cualquier pantalla." },
  { q: "¿Cobran comisión por mis ventas?", a: "No, nunca, en ningún plan. Pagás solo el plan mensual. Lo que vendés con Mercado Pago entra directo a tu cuenta de Mercado Pago, con la comisión habitual de Mercado Pago y nada más." },
  { q: "¿Cómo pago el plan?", a: "Con débito automático mensual de Mercado Pago: tarjeta de crédito, de débito o dinero en cuenta. Te registrás, autorizás el débito y la tienda se publica apenas se acredita." },
  { q: "¿Puedo cancelar cuando quiera?", a: "Sí, desde tu cuenta, sin llamados ni permanencia. La tienda sigue online hasta el último día que pagaste." },
  { q: "¿Qué pasa si un mes no se acredita el pago?", a: `Te avisamos por email y tenés ${GRACE_DAYS} días de gracia. Si no se regulariza, la tienda se pausa, pero no se borra nada: tus productos, fotos y configuración quedan guardados y vuelve a estar online apenas pagás.` },
  { q: "¿Puedo usar mi propio dominio?", a: `Sí. Arrancás con una dirección del tipo tunegocio${storeHostSuffix()} y, cuando quieras, conectamos tu dominio (.com.ar o .com) sin costo extra. Solo escribinos.` },
  { q: "¿Puedo vender sin cobrar online?", a: "Sí. Con cualquier plan podés recibir consultas por WhatsApp y pedidos con carrito, y el pago lo coordinás vos. El cobro online con Mercado Pago está desde el plan Profesional." },
  { q: "¿Puedo cambiar de plan?", a: "Sí, en cualquier momento desde tu cuenta. El cambio se aplica apenas Mercado Pago autoriza el nuevo débito." },
]

const showcase: ShowcaseItem[] = [
  {
    id: "lumbre", name: "Lumbre Casa", rubro: "Muebles y deco", plan: "Profesional", img: "/landing/lumbre-desktop.webp", domain: "lumbrecasa.com.ar", url: storeUrl({ slug: "lumbre" }), color: "#b4563a",
    points: ["Tipografía elegante y la paleta de la marca", "Portada con foto y producto destacado", "Guías de compra que posicionan en Google"],
  },
  {
    id: "andes", name: "Andes Outdoor", rubro: "Outdoor y montaña", plan: "Premium", img: "/landing/andes-desktop.webp", domain: "andesoutdoor.com.ar", url: storeUrl({ slug: "andes" }), color: "#f26a1b",
    points: ["Portada de impacto con foto a todo el ancho", "Comparador y simulador de cuotas", "Envío gratis desde un monto y cambios sin cargo"],
  },
]

const features = [
  { icon: Palette, title: "Tu marca, no la nuestra", text: "Tu logo, tus colores y tu tipografía. Nada de “hecho con…” en tu tienda." },
  { icon: MessageCircle, title: "WhatsApp que vende", text: "Botón flotante con áreas (ventas, mayoristas, postventa) y el mensaje ya armado con el producto que miran." },
  { icon: CreditCard, title: "Cobrá con Mercado Pago", text: "Carrito y checkout con tu propia cuenta: tarjetas, cuotas y dinero en cuenta. La plata va directo a vos. Desde el plan Profesional." },
  { icon: Search, title: "Aparecé en Google", text: "SEO técnico automático: sitemap, datos estructurados, fichas para Google Shopping y respuestas para buscadores con IA." },
  { icon: Truck, title: "Envíos y stock", text: "Opciones de entrega con precio, envío gratis desde un monto y control de stock que se descuenta solo. En todos los planes." },
  { icon: BarChart3, title: "Sabé qué funciona", text: "Clics a WhatsApp, consultas y llamadas por día. Conectás Google Analytics, Meta Pixel y Google Ads en un minuto." },
  { icon: Smartphone, title: "Vuela en el celular", text: "Imágenes optimizadas al subirlas y páginas que cargan al instante. Ahí es donde compra la mayoría de tus clientes." },
  { icon: Users, title: "Clientes que vuelven", text: "Cuentas de compradores, favoritos e historial de pedidos. Exportás tu base cuando quieras." },
]

export default function Landing() {
  const suffix = storeHostSuffix()
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "Organization", name: platform.name, url: platformUrl(), logo: `${platformUrl()}/icon.svg` },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: platform.name,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description,
      offers: selfServePlans.map((p) => ({ "@type": "Offer", name: `Plan ${p.name}`, price: p.price, priceCurrency: "ARS", category: "subscription" })),
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ]

  return (
    <div className={cn("lp min-h-dvh overflow-x-clip", landingFonts)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <LandingHeader />

      <main>
        {/* ------------------------------ Hero ------------------------------ */}
        <section className="relative">
          <div className="lp-grain absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden="true" />
          <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 pb-24 pt-10 md:px-8 md:pt-16 lg:grid-cols-[1.02fr_1fr] lg:gap-10 lg:pb-32">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/80 py-1.5 pl-1.5 pr-4 text-sm font-medium shadow-sm ring-1 ring-black/5">
                <span className="rounded-full bg-[var(--lp-ink)] px-2.5 py-0.5 text-xs font-semibold text-white">Nuevo</span>
                Cobrá con Mercado Pago desde tu tienda
              </p>
              <h1 className="mt-6 text-[clamp(2.75rem,7.2vw,5.6rem)] font-extrabold leading-[0.93] tracking-[-0.035em]">
                Tu negocio, abierto <span className="serif font-normal text-[var(--lp-accent)]">las&nbsp;24&nbsp;horas.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--lp-ink-2)] md:text-xl">
                Creá la tienda online de tu negocio en minutos, con tu marca. Tus clientes ven el catálogo, te escriben por <b className="font-semibold">WhatsApp</b> o pagan con <b className="font-semibold">Mercado Pago</b>. Sin comisiones por venta y sin programadores.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/registro" className="group inline-flex h-14 items-center gap-2 rounded-full bg-[var(--lp-accent)] px-7 text-lg font-semibold text-white shadow-[0_12px_30px_-10px_var(--lp-accent)] transition-transform hover:-translate-y-0.5 active:translate-y-0">
                  Crear mi tienda <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <a href="#ejemplos" className="inline-flex h-14 items-center rounded-full bg-white px-7 text-lg font-semibold ring-1 ring-black/10 transition-colors hover:bg-[var(--lp-paper-2)]">
                  Ver ejemplos
                </a>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-[var(--lp-muted)]">
                {["Lista en minutos", "Sin comisión por venta", "Cancelás cuando quieras"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-[var(--lp-accent)]" aria-hidden="true" />{t}</li>
                ))}
              </ul>
            </div>
            <HeroVisual />
          </div>
        </section>

        {/* ----------------------------- Rubros ----------------------------- */}
        <section aria-label="Rubros" className="border-y border-[var(--lp-line)] bg-white/50 py-5">
          <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            <div className="flex shrink-0 animate-marquee items-center gap-10 pr-10 motion-reduce:animate-none">
              {[...rubros, ...rubros].map((r, i) => (
                <span key={i} className="flex items-center gap-10 whitespace-nowrap text-lg font-medium text-[var(--lp-muted)]" aria-hidden={i >= rubros.length}>
                  {r} <span className="h-1.5 w-1.5 rounded-full bg-[var(--lp-accent)]" />
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------- Problema ---------------------------- */}
        <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--lp-accent)]">El problema</p>
            <h2 className="mt-3 text-[clamp(2rem,4.6vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">
              Vender por Instagram y WhatsApp funciona… <span className="serif font-normal text-[var(--lp-muted)]">hasta que no da más.</span>
            </h2>
          </div>
          <div className="mt-14 grid gap-5 md:grid-cols-2">
            <div className="rounded-3xl bg-[var(--lp-paper-2)] p-7 md:p-9">
              <p className="text-lg font-semibold text-[var(--lp-muted)]">Hoy</p>
              <ul className="mt-5 space-y-4 text-lg">
                {[
                  "Mandás el catálogo en PDF veinte veces por día.",
                  "Respondés “¿precio?” a las 11 de la noche.",
                  "Pasás el CBU a mano y esperás el comprobante.",
                  "Google no sabe que existís.",
                  "Dependés del algoritmo para que te vean.",
                ].map((t) => (
                  <li key={t} className="flex gap-3"><X className="mt-1 h-5 w-5 shrink-0 text-[#b5402a]" aria-hidden="true" />{t}</li>
                ))}
              </ul>
            </div>
            <div className="relative overflow-hidden rounded-3xl bg-[var(--lp-ink)] p-7 text-white md:p-9">
              <div className="lp-grain-dark absolute inset-0" aria-hidden="true" />
              <p className="relative text-lg font-semibold text-[var(--lp-accent)]">Con {platform.name}</p>
              <ul className="relative mt-5 space-y-4 text-lg">
                {[
                  "Un link con todo tu catálogo, precios y stock al día.",
                  "Te escriben con el producto ya elegido.",
                  "Cobrás online, en cuotas, sin pasar datos.",
                  "Tus productos aparecen en Google y Google Shopping.",
                  "Tu tienda es tuya: tu marca y tus clientes.",
                ].map((t) => (
                  <li key={t} className="flex gap-3"><Check className="mt-1 h-5 w-5 shrink-0 text-[var(--lp-accent)]" aria-hidden="true" />{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ------------------------- Cómo funciona -------------------------- */}
        <section id="como-funciona" className="scroll-mt-20 bg-white/60 py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--lp-accent)]">Cómo funciona</p>
                <h2 className="mt-3 text-[clamp(2rem,4.6vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">
                  De cero a vender <span className="serif font-normal">en tres pasos.</span>
                </h2>
              </div>
              <p className="rounded-full bg-[var(--lp-accent-soft)] px-4 py-2 font-semibold text-[#a3341a]">≈ 10 minutos hasta tu primera venta online</p>
            </div>
            <ol className="mt-14 grid gap-5 md:grid-cols-3">
              {[
                { n: "01", title: "Creá tu cuenta", text: `Nombre de tu negocio, tu email y listo. Tu tienda ya tiene su dirección: tunegocio${suffix}.`, icon: Sparkles },
                { n: "02", title: "Activá tu plan", text: "Elegís el plan y autorizás el débito mensual con Mercado Pago. Tu tienda se publica apenas se acredita.", icon: CreditCard },
                { n: "03", title: "Cargá y compartí", text: "Subí tu logo y tus productos (desde el celu también) y compartí el link en Instagram, WhatsApp y Google.", icon: ShoppingBag },
              ].map((s) => (
                <li key={s.n} className="group relative rounded-3xl bg-[var(--lp-paper)] p-7 ring-1 ring-[var(--lp-line)] transition-transform hover:-translate-y-1 md:p-8">
                  <span className="serif text-6xl text-[var(--lp-accent)]">{s.n}</span>
                  <h3 className="mt-6 text-2xl font-bold tracking-tight">{s.title}</h3>
                  <p className="mt-2 text-lg leading-relaxed text-[var(--lp-ink-2)]">{s.text}</p>
                  <s.icon className="absolute right-7 top-8 h-7 w-7 text-[var(--lp-muted)] opacity-40 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------------------- Funciones ---------------------------- */}
        <section id="funciones" className="scroll-mt-20 py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--lp-accent)]">Funciones</p>
              <h2 className="mt-3 text-[clamp(2rem,4.6vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">
                Todo lo que una tienda necesita para vender. <span className="serif font-normal text-[var(--lp-muted)]">Nada que te complique.</span>
              </h2>
            </div>

            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {/* Modos de venta: la pieza grande */}
              <div className="relative overflow-hidden rounded-3xl bg-[var(--lp-ink)] p-7 text-white md:p-9 lg:col-span-2">
                <div className="lp-grain-dark absolute inset-0" aria-hidden="true" />
                <div className="relative">
                  <LayoutGrid className="h-7 w-7 text-[var(--lp-accent)]" aria-hidden="true" />
                  <h3 className="mt-5 text-3xl font-bold tracking-tight">Vendé como te quede cómodo</h3>
                  <p className="mt-2 max-w-xl text-lg text-white/70">Empezá como catálogo y pasate a cobrar online cuando quieras, cambiando de plan.</p>
                  <div className="mt-8 grid gap-3 sm:grid-cols-3">
                    {[
                      { t: "Catálogo + WhatsApp", d: "Precios a la vista y consulta en un toque. En todos los planes.", c: "var(--lp-wa)" },
                      { t: "Carrito + pedido", d: "Arman el pedido y vos coordinás el pago. En todos los planes.", c: "#f5b400" },
                      { t: "Mercado Pago", d: "Checkout completo, cuotas y pago aprobado. Desde el Profesional.", c: "var(--lp-mp)" },
                    ].map((m) => (
                      <div key={m.t} className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
                        <span className="block h-1.5 w-10 rounded-full" style={{ background: m.c }} />
                        <p className="mt-4 font-semibold">{m.t}</p>
                        <p className="mt-1 text-sm text-white/60">{m.d}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dominio */}
              <div className="flex flex-col rounded-3xl bg-[var(--lp-accent)] p-7 text-white md:p-9">
                <Globe2 className="h-7 w-7" aria-hidden="true" />
                <h3 className="mt-5 text-3xl font-bold tracking-tight">Tu dirección, desde el primer minuto</h3>
                <p className="mt-2 text-lg text-white/85">Y cuando quieras, tu propio dominio. Lo conectamos nosotros.</p>
                <div className="mt-auto space-y-2 pt-8 font-mono text-sm">
                  <p className="truncate rounded-xl bg-white/15 px-4 py-3">tunegocio{suffix}</p>
                  <p className="truncate rounded-xl bg-white px-4 py-3 font-semibold text-[var(--lp-ink)]">tunegocio.com.ar ✓</p>
                </div>
              </div>

              {features.map((f) => (
                <div key={f.title} className="rounded-3xl bg-white p-7 ring-1 ring-[var(--lp-line)] md:p-8">
                  <f.icon className="h-7 w-7 text-[var(--lp-accent)]" aria-hidden="true" />
                  <h3 className="mt-5 text-xl font-bold tracking-tight">{f.title}</h3>
                  <p className="mt-2 leading-relaxed text-[var(--lp-ink-2)]">{f.text}</p>
                </div>
              ))}

              <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[var(--lp-paper-2)] p-7 md:p-8">
                <p className="text-5xl font-extrabold tracking-[-0.04em]">0 %</p>
                <div>
                  <p className="text-xl font-bold tracking-tight">de comisión por venta</p>
                  <p className="mt-1 text-[var(--lp-ink-2)]">Pagás el plan y listo. Lo que vendés es tuyo.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------- Ejemplos ---------------------------- */}
        <section id="ejemplos" className="scroll-mt-20 border-y border-[var(--lp-line)] bg-[var(--lp-paper-2)]/60 py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--lp-accent)]">Ejemplos</p>
              <h2 className="mt-3 text-[clamp(2rem,4.6vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">
                Una misma plataforma, <span className="serif font-normal">tiendas que no se parecen.</span>
              </h2>
              <p className="mt-4 text-lg text-[var(--lp-ink-2)]">Tres tiendas de rubros distintos, una por plan. Entrá y recorrelas como un cliente más.</p>
            </div>
            <div className="mt-14">
              <Showcase items={showcase} />
            </div>
          </div>
        </section>

        {/* ------------------------------ Precios ----------------------------- */}
        <section id="precios" className="scroll-mt-20 py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--lp-accent)]">Precios</p>
              <h2 className="mt-3 text-[clamp(2rem,4.6vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">
                Un precio fijo por mes. <span className="serif font-normal">Cero comisión por venta.</span>
              </h2>
              <p className="mt-4 text-lg text-[var(--lp-ink-2)]">Débito automático con Mercado Pago. Cambiás de plan o cancelás cuando quieras, desde tu cuenta.</p>
            </div>

            <div className="mt-14 grid items-stretch gap-5 lg:grid-cols-3">
              {plans.map((p) => {
                const featured = p.id === featuredPlan
                return (
                  <div
                    key={p.id}
                    className={cn(
                      "relative flex flex-col rounded-3xl p-7 md:p-8",
                      featured ? "bg-[var(--lp-ink)] text-white shadow-[0_40px_80px_-40px_rgb(20_18_14/0.7)] lg:-my-4 lg:py-12" : "bg-white ring-1 ring-[var(--lp-line)]",
                    )}
                  >
                    {featured && <span className="absolute right-6 top-6 rounded-full bg-[var(--lp-accent)] px-3 py-1 text-xs font-bold uppercase tracking-wider">El más elegido</span>}
                    <h3 className="text-lg font-semibold">{p.name}</h3>
                    <p className={cn("mt-1 min-h-12 text-[15px]", featured ? "text-white/70" : "text-[var(--lp-muted)]")}>{p.tagline}</p>
                    <p className="mt-6 flex items-baseline gap-1.5">
                      <span className={cn("font-extrabold tabular-nums tracking-[-0.04em]", p.price === null ? "text-4xl leading-[3rem]" : "text-5xl")}>{priceLabel(p)}</span>
                      {p.price !== null && <span className={featured ? "text-white/60" : "text-[var(--lp-muted)]"}>/mes</span>}
                    </p>
                    <p className={cn("mt-3 flex items-center gap-2 text-[15px] font-semibold", featured ? "text-white" : "text-[#1f7a46]")}>
                      <BadgePercent className={cn("h-5 w-5 shrink-0", featured && "text-[var(--lp-accent)]")} aria-hidden="true" /> Sin comisión por ventas. ¡Nunca!
                    </p>
                    {p.price === null ? (
                      <a
                        href={platform.whatsapp ? `https://wa.me/${platform.whatsapp}?text=${encodeURIComponent(`Hola! Quiero consultar por el plan ${p.name} de ${platform.name}`)}` : "#preguntas"}
                        target={platform.whatsapp ? "_blank" : undefined}
                        rel="noopener"
                        className="mt-7 inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[var(--lp-wa)] text-base font-semibold text-[#0b3d1f] transition-transform hover:-translate-y-0.5"
                      >
                        <MessageCircle className="h-5 w-5" aria-hidden="true" /> Hablemos por WhatsApp
                      </a>
                    ) : (
                      <Link
                        href={`/registro?plan=${p.id}`}
                        className={cn(
                          "mt-7 inline-flex h-13 items-center justify-center gap-2 rounded-full text-base font-semibold transition-transform hover:-translate-y-0.5",
                          featured ? "bg-[var(--lp-accent)] text-white" : "bg-[var(--lp-ink)] text-white",
                        )}
                      >
                        Empezar con {p.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                    <div className={cn("mt-8 rounded-2xl p-4", featured ? "bg-white/10" : "bg-[var(--lp-paper)]")}>
                      <p className={cn("text-xs font-semibold uppercase tracking-[0.14em]", featured ? "text-white/70" : "text-[var(--lp-muted)]")}>Cómo vendés</p>
                      <ul className="mt-3 space-y-2.5 text-[15px]">
                        {salesFeatures(p).map((s) => (
                          <li key={s.label} className={cn("flex gap-2.5", s.included ? "font-semibold" : featured ? "text-white/60" : "text-[var(--lp-muted)]")}>
                            {s.included ? (
                              <Check className={cn("mt-0.5 h-4.5 w-4.5 shrink-0", featured ? "text-[var(--lp-accent)]" : "text-[#1f7a46]")} aria-hidden="true" />
                            ) : (
                              <Minus className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                            )}
                            <span>{!s.included && <span className="sr-only">No incluye: </span>}{s.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <ul className="mt-6 space-y-3 text-[15px]">
                      {highlights(p).map((h) => (
                        <li key={h} className="flex gap-2.5"><Check className={cn("mt-0.5 h-4.5 w-4.5 shrink-0", featured ? "text-[var(--lp-accent)]" : "text-[#1f7a46]")} aria-hidden="true" />{h}</li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>

            <details className="group mx-auto mt-14 max-w-5xl rounded-3xl bg-white ring-1 ring-[var(--lp-line)] open:shadow-sm">
              <summary className="flex h-16 cursor-pointer list-none items-center justify-center gap-2 font-semibold [&::-webkit-details-marker]:hidden">
                Comparar todos los planes <ArrowRight className="h-4 w-4 transition-transform group-open:rotate-90" aria-hidden="true" />
              </summary>
              <div className="overflow-x-auto px-4 pb-6 md:px-8">
                <table className="w-full min-w-[560px] text-left text-[15px]">
                  <thead>
                    <tr className="border-b border-[var(--lp-line)]">
                      <th scope="col" className="py-3 font-medium text-[var(--lp-muted)]"><span className="sr-only">Función</span></th>
                      {plans.map((p) => <th key={p.id} scope="col" className="w-36 py-3 text-center font-semibold">{p.name}</th>)}
                    </tr>
                  </thead>
                  {featureRows.map((g) => (
                    <tbody key={g.group}>
                      <tr><th colSpan={4} scope="colgroup" className="pb-2 pt-6 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--lp-accent)]">{g.group}</th></tr>
                      {g.rows.map((r) => (
                        <tr key={r.label} className="border-b border-[var(--lp-line)]/60">
                          <th scope="row" className="py-2.5 pr-4 font-normal">{r.label}</th>
                          {plans.map((p) => {
                            const v = r.value(p)
                            return (
                              <td key={p.id} className="py-2.5 text-center">
                                {typeof v === "string" ? <span className="font-medium">{v}</span> : v ? <Check className="mx-auto h-5 w-5 text-[#1f7a46]" aria-label="Incluido" /> : <Minus className="mx-auto h-5 w-5 text-[var(--lp-line)]" aria-label="No incluido" />}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  ))}
                </table>
              </div>
            </details>
            <p className="mt-6 text-center text-sm text-[var(--lp-muted)]">Precios finales en pesos argentinos. Mercado Pago cobra su comisión habitual sobre las ventas que cobrás online.</p>
          </div>
        </section>

        {/* ---------------------------- Preguntas ---------------------------- */}
        <section id="preguntas" className="scroll-mt-20 bg-white/60 py-24 md:py-32">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--lp-accent)]">Preguntas frecuentes</p>
              <h2 className="mt-3 text-[clamp(2rem,4.6vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.03em]">
                Lo que todos <span className="serif font-normal">nos preguntan.</span>
              </h2>
              {platform.whatsapp && (
                <a href={`https://wa.me/${platform.whatsapp}?text=${encodeURIComponent(`Hola! Tengo una consulta sobre ${platform.name}`)}`} target="_blank" rel="noopener" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[var(--lp-wa)] px-5 font-semibold text-[#0b3d1f]">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" /> ¿Otra duda? Escribinos
                </a>
              )}
            </div>
            <div className="divide-y divide-[var(--lp-line)] border-y border-[var(--lp-line)]">
              {faqs.map((f) => (
                <details key={f.q} className="group">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--lp-paper-2)] text-xl transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="pb-6 pr-12 text-lg leading-relaxed text-[var(--lp-ink-2)]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------- CTA final ---------------------------- */}
        <section className="px-5 py-24 md:px-8 md:py-32">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-[var(--lp-ink)] px-6 py-16 text-center text-white md:px-12 md:py-24">
            <div className="lp-grain-dark absolute inset-0" aria-hidden="true" />
            <div className="absolute -bottom-40 left-1/2 h-80 w-[min(900px,120%)] -translate-x-1/2 rounded-full bg-[var(--lp-accent)] opacity-40 blur-[100px]" aria-hidden="true" />
            <div className="relative">
              <h2 className="mx-auto max-w-4xl text-[clamp(2.25rem,6vw,4.75rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
                Tu próxima venta puede entrar <span className="serif font-normal text-[var(--lp-accent)]">esta noche.</span>
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-lg text-white/70">Creá tu tienda ahora y compartí el link hoy mismo. Sin contratos, sin comisiones.</p>
              <Link href="/registro" className="group mt-10 inline-flex h-14 items-center gap-2 rounded-full bg-[var(--lp-accent)] px-8 text-lg font-semibold text-white transition-transform hover:-translate-y-0.5">
                Crear mi tienda <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <p className="mt-4 text-sm text-white/50">Desde {formatArs(Math.min(...selfServePlans.map((p) => p.price!)))} por mes</p>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  )
}
