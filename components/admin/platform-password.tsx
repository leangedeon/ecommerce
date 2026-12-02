"use client"

import { useState, useTransition } from "react"
import { changePlatformPassword } from "@/lib/actions/platform"
import { Button, TextField } from "@/components/admin/ui"

export function PlatformPassword() {
  const [cur, setCur] = useState("")
  const [next, setNext] = useState("")
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})
  const [saving, start] = useTransition()
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const r = await changePlatformPassword(cur, next)
          setMsg(r.ok ? { ok: "Contraseña actualizada" } : { error: r.error })
          if (r.ok) { setCur(""); setNext("") }
        })
      }}
    >
      <TextField label="Contraseña actual" type="password" value={cur} onChange={setCur} autoComplete="current-password" required />
      <TextField label="Nueva contraseña" type="password" value={next} onChange={setNext} autoComplete="new-password" minLength={8} required />
      {msg.error && <p className="text-sm text-red-600">{msg.error}</p>}
      {msg.ok && <p className="text-sm text-emerald-700">{msg.ok}</p>}
      <Button type="submit" loading={saving}>Cambiar contraseña</Button>
    </form>
  )
}
