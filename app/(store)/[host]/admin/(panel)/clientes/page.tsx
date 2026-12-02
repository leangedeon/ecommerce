import { storeFromParams, type HostParams } from "@/lib/page"
import { adminCustomers } from "@/lib/admin-data"
import { formatDate } from "@/lib/utils"
import { Badge, EmptyState, PageHeader } from "@/components/admin/ui"
import { CustomerToggle } from "@/components/admin/customer-toggle"

export default async function CustomersAdmin({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const customers = await adminCustomers(store.id)
  return (
    <>
      <PageHeader title="Clientes" lead={`${customers.length} cuentas registradas en el sitio.`} actions={customers.length ? <a href="/api/staff/export-customers" className="inline-flex h-11 items-center rounded-lg bg-white px-4 text-sm font-semibold ring-1 ring-zinc-300">Exportar CSV</a> : undefined} />
      {customers.length ? (
        <ul className="divide-y divide-zinc-100 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-zinc-200">
          {customers.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{c.name || "Sin nombre"}</p>
                <p className="truncate text-sm text-zinc-500">{c.email}{c.phone ? ` · ${c.phone}` : ""}</p>
              </div>
              <span className="text-xs text-zinc-400">Alta {formatDate(c.created_at)}</span>
              {!c.active && <Badge tone="red">Bloqueado</Badge>}
              <CustomerToggle id={c.id} active={c.active} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Sin clientes registrados" text="Los compradores pueden crear su cuenta desde el ícono de persona del sitio." />
      )}
    </>
  )
}
