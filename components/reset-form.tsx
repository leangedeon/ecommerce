"use client"

import { useEffect, useState } from "react"
import { AuthForm } from "@/components/auth-form"

/** Lee el token del enlace (?token=) y pide la nueva contraseña. */
export function ResetForm({ endpoint, redirectTo }: { endpoint: string; redirectTo: string }) {
  const [token, setToken] = useState<string | null>(null)
  useEffect(() => setToken(new URLSearchParams(window.location.search).get("token") ?? ""), [])
  if (token === null) return null
  if (!token) return <p className="text-sm text-danger">El enlace no es válido. Pedí uno nuevo.</p>
  return (
    <AuthForm
      endpoint={endpoint}
      hidden={{ token }}
      redirectTo={redirectTo}
      submitLabel="Guardar contraseña"
      fields={[{ name: "password", label: "Nueva contraseña (mínimo 8 caracteres)", type: "password", autoComplete: "new-password", minLength: 8 }]}
    />
  )
}
