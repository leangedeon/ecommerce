import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Check } from "lucide-react"
import { getSession } from "@/lib/auth"
import { storeHostSuffix } from "@/lib/hosts"
import { platform } from "@/lib/platform"
import { featuredPlan, formatArs, selfServePlans as plans } from "@/lib/plan-features"
import { GRACE_DAYS } from "@/lib/billing-rules"
import { landingFonts } from "@/lib/landing-fonts"
import { LandingHeader } from "@/components/landing/header"
import { SignupForm } from "@/components/landing/signup-form"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: { absolute: `Creá tu tienda · ${platform.name}` },
  description: "Creá tu tienda online en minutos: tu marca, WhatsApp y Mercado Pago. Sin comisiones por venta.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/registro" },
  icons: { icon: "/icon.svg" },
}

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  if (await getSession("owner")) redirect("/cuenta")
  const { plan } = await searchParams
  const initial = plans.find((p) => p.id === plan)?.id ?? featuredPlan
  return (
    <div className={cn("lp min-h-dvh", landingFonts)}>
      <LandingHeader minimal />
      <main className="mx-auto grid max-w-6xl gap-12 px-5 pb-24 pt-8 md:px-8 md:pt-14 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
            Creá tu tienda. <span className="serif font-normal text-[var(--lp-accent)]">Ahora.</span>
          </h1>
          <p className="mt-4 max-w-lg text-lg text-[var(--lp-ink-2)]">Tres pasos y la tenés. Después la personalizás con calma desde tu panel.</p>
          <div className="mt-10">
            <SignupForm plans={plans.map((p) => ({ id: p.id, name: p.name, price: formatArs(p.price!), tagline: p.tagline }))} initialPlan={initial} hostSuffix={storeHostSuffix()} />
          </div>
          <p className="mt-8 text-center text-[15px] text-[var(--lp-muted)]">
            ¿Ya tenés cuenta? <a href="/ingresar" className="font-semibold text-[var(--lp-ink)] underline underline-offset-4">Ingresá</a>
          </p>
        </div>
        <aside className="lg:pt-24">
          <div className="sticky top-24 rounded-3xl bg-[var(--lp-ink)] p-7 text-white md:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--lp-accent)]">Qué pasa después</p>
            <ol className="mt-6 space-y-6">
              {[
                ["Pagás en Mercado Pago", "Autorizás el débito mensual con tarjeta o dinero en cuenta."],
                ["Tu tienda se publica", "Apenas se acredita, queda online en su dirección."],
                ["La dejás a tu gusto", "Logo, colores, WhatsApp y productos, desde tu panel."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="serif text-3xl leading-none text-[var(--lp-accent)]">{i + 1}</span>
                  <span>
                    <span className="block font-semibold">{t}</span>
                    <span className="block text-white/65">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
            <ul className="mt-8 space-y-2 border-t border-white/10 pt-6 text-[15px] text-white/80">
              {["Sin comisión por venta", "Cancelás cuando quieras", `${GRACE_DAYS} días de gracia si falla un cobro`, "Tus datos y productos siempre son tuyos"].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-[var(--lp-accent)]" aria-hidden="true" />{t}</li>
              ))}
            </ul>
          </div>
        </aside>
      </main>
    </div>
  )
}
