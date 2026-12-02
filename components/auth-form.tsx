"use client"

import { useState } from "react"
import { Eye, EyeOff, Loader2 } from "lucide-react"

/**
 * Formulario de autenticación genérico (login, registro, recuperar clave).
 * Lo usan el sitio de la tienda, el panel de la tienda y el superadmin; los
 * colores salen de las variables del tema donde se monta.
 */
export type AuthField = { name: string; label: string; type?: string; autoComplete?: string; required?: boolean; minLength?: number }

export function AuthForm({
  endpoint,
  fields,
  submitLabel,
  redirectTo,
  extra,
  successMessage,
  hidden,
}: {
  endpoint: string
  fields: AuthField[]
  submitLabel: string
  redirectTo?: string
  extra?: React.ReactNode
  successMessage?: string
  hidden?: Record<string, string>
}) {
  const [error, setError] = useState("")
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const [show, setShow] = useState(false)

  if (done && successMessage) return <p role="status" className="rounded-brand bg-ok/10 p-4 text-sm">{successMessage}</p>

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        const body = { ...Object.fromEntries(new FormData(e.currentTarget)), ...hidden }
        try {
          const res = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
          const data = await res.json().catch(() => ({}))
          if (!res.ok) {
            setError(data.error ?? "Algo salió mal. Probá de nuevo.")
            return
          }
          if (redirectTo) {
            const back = new URLSearchParams(window.location.search).get("volver")
            window.location.href = back && back.startsWith("/") && !back.startsWith("//") ? back : redirectTo
          } else setDone(true)
        } catch {
          setError("Sin conexión. Probá de nuevo.")
        } finally {
          setLoading(false)
        }
      }}
    >
      {fields.map((f) => (
        <label key={f.name} className="block">
          <span className="text-sm font-medium">{f.label}</span>
          <span className="relative mt-1.5 block">
            <input
              name={f.name}
              type={f.type === "password" && show ? "text" : (f.type ?? "text")}
              autoComplete={f.autoComplete}
              required={f.required ?? true}
              minLength={f.minLength}
              className="h-12 w-full rounded-brand bg-paper px-3 pr-11 text-base outline-none ring-1 ring-line focus:ring-2 focus:ring-signal"
            />
            {f.type === "password" && (
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"} className="absolute right-1 top-1 grid h-10 w-10 place-items-center text-muted">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            )}
          </span>
        </label>
      ))}
      {extra}
      {error && <p role="alert" className="rounded-brand bg-danger/10 p-3 text-sm text-danger">{error}</p>}
      <button type="submit" disabled={loading} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-brand bg-signal font-semibold text-signal-ink disabled:opacity-60">
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {submitLabel}
      </button>
    </form>
  )
}
