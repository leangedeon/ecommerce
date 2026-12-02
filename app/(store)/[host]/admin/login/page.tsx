import Link from "next/link"
import { storeFromParams, type HostParams } from "@/lib/page"
import { AuthForm } from "@/components/auth-form"
import { LoginCard } from "@/components/admin/login-card"

export const metadata = { title: "Panel · Ingresar", robots: { index: false, follow: false } }

export default async function AdminLogin({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return (
    <LoginCard title={store.name} subtitle="Panel de administración" footer={<Link href="/admin/recuperar" className="underline">¿Olvidaste tu contraseña?</Link>}>
      <AuthForm
        endpoint="/api/staff/login"
        redirectTo="/admin"
        submitLabel="Ingresar"
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "username" },
          { name: "password", label: "Contraseña", type: "password", autoComplete: "current-password" },
        ]}
      />
    </LoginCard>
  )
}
