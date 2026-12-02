import { notFound } from "next/navigation"
import { storeFromParams, type HostParams } from "@/lib/page"
import { pageMetadata } from "@/lib/seo"
import { AuthForm } from "@/components/auth-form"
import { A, AccountCard } from "@/components/store/account-shell"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, { title: "Ingresar", description: `Ingresá a tu cuenta de ${store.name}.`, path: "/cuenta/ingresar", noindex: true })
}

export default async function LoginPage({ params, searchParams }: { params: HostParams; searchParams: Promise<{ next?: string }> }) {
  const store = await storeFromParams(params)
  // Solo rutas internas (evita redirecciones a otros sitios).
  const next = (await searchParams).next
  const redirectTo = next && /^\/[a-z0-9/_-]*$/i.test(next) && !next.startsWith("//") ? next : "/cuenta"
  if (!store.modules.accounts) notFound()
  return (
    <AccountCard title="Ingresar" lead="Accedé a tus pedidos, favoritos y consultas." footer={<>¿No tenés cuenta? <A href="/cuenta/registro">Creala gratis</A></>}>
      <AuthForm
        endpoint="/api/account/login"
        redirectTo={redirectTo}
        submitLabel="Ingresar"
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Contraseña", type: "password", autoComplete: "current-password" },
        ]}
        extra={<p className="text-right text-sm"><A href="/cuenta/recuperar">¿Olvidaste tu contraseña?</A></p>}
      />
    </AccountCard>
  )
}
