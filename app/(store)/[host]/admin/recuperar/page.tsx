import Link from "next/link"
import { storeFromParams, type HostParams } from "@/lib/page"
import { AuthForm } from "@/components/auth-form"
import { LoginCard } from "@/components/admin/login-card"

export const metadata = { title: "Panel · Recuperar contraseña", robots: { index: false, follow: false } }

export default async function AdminForgot({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return (
    <LoginCard title="Recuperar contraseña" subtitle={store.name} footer={<Link href="/admin/login" className="underline">Volver</Link>}>
      <AuthForm endpoint="/api/staff/forgot" submitLabel="Enviar enlace" successMessage="Si el email pertenece a un administrador, te llega un enlace en unos minutos." fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]} />
    </LoginCard>
  )
}
