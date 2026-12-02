"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { createStoreAdmin, deleteStoreUser, resetUserPassword, setUserActive } from "@/lib/actions/platform"
import { formatDate } from "@/lib/utils"
import { Badge, Button, Card, TextField } from "@/components/admin/ui"

export type StaffRow = { id: string; email: string; name: string; active: boolean; last_login_at: string | null; created_at: string }

export function UsersTab({ storeId, staff }: { storeId: string; staff: StaffRow[] }) {
  const router = useRouter()
  const [f, setF] = useState({ email: "", name: "", password: "" })
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})
  const [pending, start] = useTransition()
  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, ok: string) =>
    start(async () => {
      const r = await fn()
      setMsg(r.ok ? { ok } : { error: r.error })
      if (r.ok) router.refresh()
    })

  return (
    <div className="space-y-6">
      <Card title="Administradores de la tienda" description="Entran en /admin del sitio de la tienda para cargar productos y ver consultas y pedidos.">
        {staff.length ? (
          <ul className="divide-y divide-zinc-100 rounded-lg ring-1 ring-zinc-200">
            {staff.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-2 px-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{u.name || u.email}</p>
                  <p className="truncate text-xs text-zinc-500">{u.email} · {u.last_login_at ? `último ingreso ${formatDate(u.last_login_at)}` : "nunca ingresó"}</p>
                </div>
                {!u.active && <Badge tone="red">Desactivado</Badge>}
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const p = prompt(`Nueva contraseña para ${u.email} (mín. 8 caracteres):`)
                    if (p) act(() => resetUserPassword(u.id, p), "Contraseña cambiada. Pasásela al cliente.")
                  }}
                >
                  Cambiar clave
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => act(() => setUserActive(u.id, !u.active), u.active ? "Desactivado" : "Activado")}>
                  {u.active ? "Desactivar" : "Activar"}
                </Button>
                <Button type="button" size="sm" variant="ghost" className="text-red-600" onClick={() => confirm(`¿Eliminar a ${u.email}?`) && act(() => deleteStoreUser(u.id), "Eliminado")}>
                  Eliminar
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-zinc-500">Todavía no hay administradores.</p>
        )}
        {(msg.ok || msg.error) && <p className={`mt-3 text-sm ${msg.error ? "text-red-600" : "text-emerald-700"}`}>{msg.error ?? msg.ok}</p>}
      </Card>
      <Card title="Agregar administrador">
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Nombre" value={f.name} onChange={(v) => setF({ ...f, name: v })} />
          <TextField label="Email" type="email" value={f.email} onChange={(v) => setF({ ...f, email: v })} autoComplete="off" />
          <TextField label="Contraseña inicial" value={f.password} onChange={(v) => setF({ ...f, password: v })} autoComplete="new-password" />
        </div>
        <div className="mt-4 flex justify-end">
          <Button
            type="button"
            loading={pending}
            disabled={!f.email || f.password.length < 8}
            onClick={() =>
              act(async () => {
                const r = await createStoreAdmin(storeId, f)
                if (r.ok) setF({ email: "", name: "", password: "" })
                return r
              }, "Administrador creado")
            }
          >
            Crear administrador
          </Button>
        </div>
      </Card>
    </div>
  )
}
