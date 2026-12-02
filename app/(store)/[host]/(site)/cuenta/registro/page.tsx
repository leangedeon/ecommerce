import { notFound } from "next/navigation"
import { storeFromParams, type HostParams } from "@/lib/page"
import { pageMetadata } from "@/lib/seo"
import { AuthForm } from "@/components/auth-form"
import { A, AccountCard } from "@/components/store/account-shell"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, { title: "Crear cuenta", description: `Creá tu cuenta en ${store.name}.`, path: "/cuenta/registro", noindex: true })
}

export default async function RegisterPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  if (!store.modules.accounts) notFound()
  return (
    <AccountCard title="Crear cuenta" lead="Guardá productos, seguí tus consultas y comprá más rápido." footer={<>¿Ya tenés cuenta? <A href="/cuenta/ingresar">Ingresá</A></>}>
      <AuthForm
        endpoint="/api/account/register"
        redirectTo="/cuenta"
        submitLabel="Crear cuenta"
        fields={[
          { name: "name", label: "Nombre y apellido", autoComplete: "name" },
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "phone", label: "Teléfono (opcional)", type: "tel", autoComplete: "tel", required: false },
          { name: "password", label: "Contraseña (mínimo 8 caracteres)", type: "password", autoComplete: "new-password", minLength: 8 },
        ]}
      />
    </AccountCard>
  )
}
