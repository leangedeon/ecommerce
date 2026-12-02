import { AuthForm } from "@/components/auth-form"
import { LoginCard } from "@/components/admin/login-card"

export const metadata = { title: "Ingresar" }

export default function PlatformLogin() {
  return (
    <LoginCard title="Superadmin" subtitle="Plataforma de tiendas">
      <AuthForm
        endpoint="/api/platform/login"
        redirectTo="/superadmin"
        submitLabel="Ingresar"
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "username" },
          { name: "password", label: "Contraseña", type: "password", autoComplete: "current-password" },
        ]}
      />
    </LoginCard>
  )
}
