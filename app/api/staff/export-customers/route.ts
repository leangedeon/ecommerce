import { currentStore, getSession } from "@/lib/auth"
import { adminCustomers } from "@/lib/admin-data"

const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`

export async function GET() {
  const [store, s] = await Promise.all([currentStore(), getSession("staff")])
  if (!store || !s || s.storeId !== store.id) return new Response("No autorizado", { status: 401 })
  const rows = await adminCustomers(store.id)
  const csv = ["Nombre,Email,Teléfono,Alta,Último ingreso,Activo", ...rows.map((r) => [r.name, r.email, r.phone, r.created_at, r.last_login_at ?? "", r.active ? "sí" : "no"].map(cell).join(","))].join("\n")
  return new Response(`﻿${csv}`, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="clientes-${store.slug}.csv"` } })
}
