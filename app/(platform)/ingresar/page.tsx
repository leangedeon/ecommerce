import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { platform } from "@/lib/platform"
import { landingFonts } from "@/lib/landing-fonts"
import { AuthForm } from "@/components/auth-form"
import { Logo } from "@/components/landing/logo"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: { absolute: `Ingresar · ${platform.name}` }, robots: { index: false, follow: true }, icons: { icon: "/icon.svg" } }

export default async function OwnerLogin() {
  if (await getSession("owner")) redirect("/cuenta")
  return (
    <div className={cn("lp grid min-h-dvh place-items-center px-5 py-12", landingFonts)}>
      <div className="lp-grain fixed inset-0 -z-10 [mask-image:radial-gradient(closest-side,black,transparent)]" aria-hidden="true" />
      <main className="w-full max-w-md">
        <Link href="/" aria-label="Inicio" className="mx-auto mb-8 flex w-fit"><Logo /></Link>
        <div className="rounded-3xl bg-white p-7 shadow-[0_30px_60px_-30px_rgb(20_18_14/0.35)] ring-1 ring-black/5 md:p-9 [--line:var(--lp-line)] [--muted:var(--lp-muted)] [--paper:#faf8f4] [--radius:0.75rem] [--signal-ink:#fff] [--signal:var(--lp-ink)]">
          <h1 className="text-3xl font-extrabold tracking-tight">Hola de nuevo</h1>
          <p className="mt-1 text-[var(--lp-muted)]">Ingresá para ver tu tienda, tu plan y tus pagos.</p>
          <div className="mt-7">
            <AuthForm
              endpoint="/api/owner/login"
              redirectTo="/cuenta"
              submitLabel="Ingresar"
              fields={[
                { name: "email", label: "Email", type: "email", autoComplete: "username" },
                { name: "password", label: "Contraseña", type: "password", autoComplete: "current-password" },
              ]}
            />
          </div>
        </div>
        <p className="mt-6 text-center text-[15px] text-[var(--lp-muted)]">
          ¿Todavía no tenés tienda? <Link href="/registro" className="font-semibold text-[var(--lp-ink)] underline underline-offset-4">Creala ahora</Link>
        </p>
      </main>
    </div>
  )
}
