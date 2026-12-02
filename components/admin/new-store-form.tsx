"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { createStore } from "@/lib/actions/platform"
import { slugify } from "@/lib/utils"
import { Card, SaveBar, TextField } from "@/components/admin/ui"

export function NewStoreForm({ rootDomain }: { rootDomain: string }) {
  const router = useRouter()
  const [f, setF] = useState({ name: "", slug: "", adminEmail: "", adminName: "", adminPassword: "" })
  const [error, setError] = useState("")
  const [saving, start] = useTransition()
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }))
  const slug = f.slug || slugify(f.name)
  return (
    <form
      className="max-w-2xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const r = await createStore(f)
          if (!r.ok) return setError(r.error)
          router.push(`/superadmin/tiendas/${(r.data as { id: string }).id}`)
        })
      }}
    >
      <Card title="Tienda">
        <div className="space-y-4">
          <TextField label="Nombre comercial" value={f.name} onChange={(v) => set("name", v)} required placeholder="Ej: REYMA" />
          <TextField label="Subdominio" hint={`${slug || "mitienda"}.${rootDomain}. El dominio propio se carga después.`} value={f.slug} onChange={(v) => set("slug", slugify(v))} placeholder={slugify(f.name)} />
        </div>
      </Card>
      <Card title="Administrador de la tienda" description="Opcional. Es quien carga productos y ve consultas. Lo podés crear después.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Nombre" value={f.adminName} onChange={(v) => set("adminName", v)} />
          <TextField label="Email" type="email" value={f.adminEmail} onChange={(v) => set("adminEmail", v)} autoComplete="off" />
          <TextField label="Contraseña inicial" type="text" hint="Mínimo 8 caracteres. Pasásela y que la cambie." value={f.adminPassword} onChange={(v) => set("adminPassword", v)} autoComplete="new-password" className="sm:col-span-2" />
        </div>
      </Card>
      <SaveBar saving={saving} error={error} label="Crear tienda" />
    </form>
  )
}
