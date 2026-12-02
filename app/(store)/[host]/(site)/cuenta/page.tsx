import { notFound, redirect } from "next/navigation"
import { storeFromParams, type HostParams } from "@/lib/page"
import { getCustomer } from "@/lib/auth"
import { db, T } from "@/lib/db"
import { getProducts } from "@/lib/catalog"
import { formatDate, formatPrice } from "@/lib/utils"
import { orderStatusLabel, sellsOnline } from "@/lib/checkout"
import Link from "next/link"
import { ProductCard } from "@/components/store/product-card"
import { LogoutButton } from "@/components/logout-button"

export const dynamic = "force-dynamic"
export const metadata = { title: "Mi cuenta", robots: { index: false, follow: false } }

const statusLabel: Record<string, string> = { new: "Recibida", in_progress: "En proceso", answered: "Respondida", closed: "Cerrada", spam: "Recibida" }

export default async function AccountPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  if (!store.modules.accounts) notFound()
  const session = await getCustomer(store.id)
  if (!session) redirect("/cuenta/ingresar")

  const [{ data: favs }, { data: inquiries }, products, { data: orders }] = await Promise.all([
    db().from(T.favorites).select("product_id").eq("user_id", session.userId),
    db().from(T.inquiries).select("id, subject, message, status, created_at").eq("store_id", store.id).eq("user_id", session.userId).order("created_at", { ascending: false }).limit(20),
    getProducts(store.id),
    // Solo los pedidos hechos con la sesión iniciada (el email de la cuenta no está verificado).
    db().from(T.orders).select("number, status, total, created_at, public_token, payment").eq("store_id", store.id).eq("user_id", session.userId).order("created_at", { ascending: false }).limit(30),
  ])
  const favIds = new Set((favs ?? []).map((f) => f.product_id))
  const favorites = products.filter((p) => favIds.has(p.id))

  return (
    <>
      <section className="bg-ink text-on-ink">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 py-10 md:px-6 md:py-14">
          <div>
            <p className="text-sm text-on-ink/60">Mi cuenta</p>
            <h1 className="mt-1 font-display text-4xl font-bold md:text-5xl">Hola, {session.name.split(" ")[0] || "!"}</h1>
            <p className="mt-1 text-sm text-on-ink/60">{session.email}</p>
          </div>
          <LogoutButton endpoint="/api/account/logout" className="text-on-ink/70 hover:text-on-ink" />
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 md:px-6 md:py-14">
        {(sellsOnline(store.salesMode) || !!orders?.length) && (
          <section>
            <h2 className="font-display text-3xl font-bold">Mis pedidos</h2>
            {orders?.length ? (
              <ul className="mt-6 divide-y divide-line overflow-hidden rounded-brand bg-surface ring-1 ring-line">
                {orders.filter((o) => !(o.payment?.provider === "mercadopago" && o.status === "pending" && !o.payment?.paymentId)).map((o) => (
                  <li key={o.public_token}>
                    <Link href={`/pedido/${o.public_token}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-paper md:p-5">
                      <span className="font-semibold">Pedido #{o.number}</span>
                      <span className="flex items-center gap-3 text-sm">
                        <span className="text-muted">{formatDate(o.created_at)}</span>
                        <span className="font-semibold tabular-nums">{formatPrice(Number(o.total))}</span>
                        <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold ring-1 ring-line">{orderStatusLabel[o.status]}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-muted">Cuando hagas una compra, la vas a ver acá.</p>
            )}
          </section>
        )}
        {store.modules.favorites && (
          <section>
            <h2 className="font-display text-3xl font-bold">Favoritos</h2>
            {favorites.length ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">{favorites.map((p) => <ProductCard key={p.id} product={p} />)}</div>
            ) : (
              <p className="mt-3 text-muted">Todavía no guardaste productos. Tocá “Guardar” en la ficha de cualquier producto.</p>
            )}
          </section>
        )}
        <section>
          <h2 className="font-display text-3xl font-bold">Mis consultas</h2>
          {inquiries?.length ? (
            <ul className="mt-6 divide-y divide-line overflow-hidden rounded-brand bg-surface ring-1 ring-line">
              {inquiries.map((q) => (
                <li key={q.id} className="flex flex-col gap-1 p-4 md:flex-row md:items-center md:justify-between md:p-5">
                  <div className="min-w-0">
                    <p className="font-semibold">{q.subject || "Consulta"}</p>
                    <p className="line-clamp-1 text-sm text-muted">{q.message}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-sm">
                    <span className="text-muted">{formatDate(q.created_at)}</span>
                    <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold ring-1 ring-line">{statusLabel[q.status]}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-muted">Las consultas que envíes con tu sesión iniciada aparecen acá.</p>
          )}
        </section>
      </div>
    </>
  )
}
