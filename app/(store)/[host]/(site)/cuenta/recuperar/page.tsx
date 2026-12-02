import { notFound } from "next/navigation"
import { storeFromParams, type HostParams } from "@/lib/page"
import { pageMetadata } from "@/lib/seo"
import { AuthForm } from "@/components/auth-form"
import { A, AccountCard } from "@/components/store/account-shell"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, { title: "Recuperar contraseña", description: "Recuperá el acceso a tu cuenta.", path: "/cuenta/recuperar", noindex: true })
}

export default async function ForgotPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  if (!store.modules.accounts) notFound()
  return (
    <AccountCard title="Recuperar contraseña" lead="Te mandamos un enlace por email para elegir una nueva." footer={<A href="/cuenta/ingresar">Volver a ingresar</A>}>
      <AuthForm
        endpoint="/api/account/forgot"
        submitLabel="Enviar enlace"
        successMessage="Si el email corresponde a una cuenta, te llega un enlace en unos minutos. Revisá también la carpeta de spam."
        fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
      />
    </AccountCard>
  )
}
