import "server-only"
import { db, T } from "@/lib/db"
import { escapeHtml as esc, mailLayout, sendStoreMail } from "@/lib/mailer"
import { storeUrl } from "@/lib/hosts"
import { defaultMail, merge } from "@/lib/defaults"
import { effectiveSales, planAllowsReports } from "@/lib/plans"
import { isBillingBlocked } from "@/lib/billing-rules"
import type { ReportSettings, StoreRow } from "@/lib/types"

/**
 * Reporte diario por email (Premium y Enterprise): ventas, visitas y pendientes
 * del día anterior, comparados con el mismo día de la semana pasada. Los lunes
 * suma el resumen de la semana. Sale a las 8 (ARG) con la cuenta de Gmail de la
 * tienda, desde el cron /api/cron/reports.
 */

/* ------------------------------ Fechas (ARG) ------------------------------ */

// Argentina no tiene horario de verano: UTC-3 fijo.
const ARG_OFFSET = 3 * 3_600_000
const DAY = 86_400_000

/** Día de hoy en Argentina, como "YYYY-MM-DD". */
export const argToday = (now = Date.now()) => new Date(now - ARG_OFFSET).toISOString().slice(0, 10)
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10)
/** Inicio del día en Argentina, en UTC. */
const startOf = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`) + ARG_OFFSET).toISOString()
const weekday = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay()
const dayLabel = (day: string) =>
  new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`))
const WEEKDAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"]
/** "jue 10/12" */
const shortLabel = (day: string) => `${WEEKDAYS[weekday(day)]} ${day.slice(8, 10)}/${day.slice(5, 7)}`

/* ------------------------------ Destinatarios ------------------------------ */

const EMAIL = /^[^\s@;,]+@[^\s@;,]+\.[^\s@;,]+$/

/** "a@x.com; b@y.com" → lista válida y sin repetidos (máx. 20). Devuelve también lo que no es un email. */
export function parseRecipients(raw: string) {
  const parts = raw.split(/[;,\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean)
  const valid = [...new Set(parts.filter((p) => EMAIL.test(p)))].slice(0, 20)
  return { valid, invalid: parts.filter((p) => !EMAIL.test(p)) }
}

/* ------------------------------ Datos ------------------------------ */

type OrderRow = { id: string; total: number | string; status: string; currency: string }
type Money = Record<string, number>

const PAID = new Set(["paid", "shipped", "delivered"])
const OPEN = ["pending", "confirmed", "paid"]

async function ordersIn(storeId: string, from: string, to: string) {
  const { data, error } = await db()
    .from(T.orders)
    .select("id, total, status, currency")
    .eq("store_id", storeId)
    .gte("created_at", startOf(from))
    .lt("created_at", startOf(to))
    .neq("status", "cancelled")
    .limit(5000)
  if (error) throw error
  const rows = (data ?? []) as OrderRow[]
  const revenue: Money = {}
  for (const o of rows) revenue[o.currency || "ARS"] = (revenue[o.currency || "ARS"] ?? 0) + Number(o.total)
  return { rows, count: rows.length, revenue, paid: rows.filter((o) => PAID.has(o.status)).length }
}

/** Visitas y páginas vistas. null si todavía no existe la tabla (falta la migración 005). */
async function viewsIn(storeId: string, from: string, to: string) {
  const { data, error } = await db().from(T.pageViews).select("path, views, visits").eq("store_id", storeId).gte("day", from).lt("day", to).limit(10000)
  if (error) return null
  const rows = (data ?? []) as { path: string; views: number; visits: number }[]
  const byPath = new Map<string, number>()
  for (const r of rows) byPath.set(r.path, (byPath.get(r.path) ?? 0) + r.views)
  return {
    visits: rows.reduce((n, r) => n + r.visits, 0),
    views: rows.reduce((n, r) => n + r.views, 0),
    top: [...byPath].sort((a, b) => b[1] - a[1]).slice(0, 5),
  }
}

async function topProducts(orderIds: string[]) {
  if (!orderIds.length) return []
  const { data } = await db().from(T.orderItems).select("name, quantity, total").in("order_id", orderIds.slice(0, 500))
  const map = new Map<string, { qty: number; total: number }>()
  for (const i of (data ?? []) as { name: string; quantity: number; total: number | string }[]) {
    const cur = map.get(i.name) ?? { qty: 0, total: 0 }
    map.set(i.name, { qty: cur.qty + i.quantity, total: cur.total + Number(i.total) })
  }
  return [...map].sort((a, b) => b[1].qty - a[1].qty || b[1].total - a[1].total).slice(0, 5)
}

async function count(q: PromiseLike<{ count: number | null }>) {
  return (await q).count ?? 0
}

type ReportStore = Pick<StoreRow, "id" | "name" | "slug" | "custom_domain" | "plan" | "sales_mode" | "branding" | "status" | "billing_status" | "paid_until" | "mail" | "reports">
const STORE_FIELDS = "id, name, slug, custom_domain, plan, sales_mode, branding, status, billing_status, paid_until, mail, reports"

export async function buildDailyReport(store: ReportStore, today = argToday()) {
  const day = addDays(today, -1)
  const lastWeek = addDays(day, -7)
  const head = { count: "exact" as const, head: true }
  const since = startOf(day)
  const until = startOf(today)
  const id = store.id

  const [orders, prevOrders, views, prevViews, open, unanswered, inquiries, whatsapp, phone, customers, outOfStock] = await Promise.all([
    ordersIn(id, day, today),
    ordersIn(id, lastWeek, addDays(lastWeek, 1)),
    viewsIn(id, day, today),
    viewsIn(id, lastWeek, addDays(lastWeek, 1)),
    count(db().from(T.orders).select("*", head).eq("store_id", id).in("status", OPEN)),
    count(db().from(T.inquiries).select("*", head).eq("store_id", id).eq("status", "new")),
    count(db().from(T.inquiries).select("*", head).eq("store_id", id).gte("created_at", since).lt("created_at", until)),
    count(db().from(T.events).select("*", head).eq("store_id", id).eq("type", "whatsapp_click").gte("created_at", since).lt("created_at", until)),
    count(db().from(T.events).select("*", head).eq("store_id", id).eq("type", "phone_click").gte("created_at", since).lt("created_at", until)),
    count(db().from(T.users).select("*", head).eq("store_id", id).eq("role", "customer").gte("created_at", since).lt("created_at", until)),
    count(db().from(T.products).select("*", head).eq("store_id", id).eq("active", true).eq("stock_status", "out_of_stock")),
  ])
  const top = await topProducts(orders.rows.map((o) => o.id))

  // Los lunes: la semana que terminó (lunes a domingo) contra la anterior.
  let week: null | { orders: Awaited<ReturnType<typeof ordersIn>>; prev: Awaited<ReturnType<typeof ordersIn>>; views: Awaited<ReturnType<typeof viewsIn>>; prevViews: Awaited<ReturnType<typeof viewsIn>> } = null
  if (weekday(today) === 1) {
    const from = addDays(today, -7)
    const prevFrom = addDays(today, -14)
    const [w, p, wv, pv] = await Promise.all([ordersIn(id, from, today), ordersIn(id, prevFrom, from), viewsIn(id, from, today), viewsIn(id, prevFrom, from)])
    week = { orders: w, prev: p, views: wv, prevViews: pv }
  }

  return { day, lastWeek, orders, prevOrders, views, prevViews, top, open, unanswered, inquiries, whatsapp, phone, customers, outOfStock, week }
}

/* ------------------------------ Mail ------------------------------ */

const ars = (n: number, currency = "ARS") =>
  new Intl.NumberFormat("es-AR", { style: "currency", currency, maximumFractionDigits: 0 }).format(n)
const money = (m: Money) => {
  const entries = Object.entries(m).filter(([, v]) => v)
  return entries.length ? entries.map(([c, v]) => ars(v, c)).join(" + ") : ars(0)
}
const main = (m: Money) => m.ARS ?? Object.values(m)[0] ?? 0
const num = (n: number) => new Intl.NumberFormat("es-AR").format(n)

function delta(cur: number, prev: number, vs: string) {
  if (!prev && !cur) return `<span style="color:#a1a1aa">sin cambios vs. ${vs}</span>`
  if (!prev) return `<span style="color:#15803d">▲ nuevo vs. ${vs}</span>`
  const pct = Math.round(((cur - prev) / prev) * 100)
  if (pct === 0) return `<span style="color:#a1a1aa">igual que ${vs}</span>`
  return `<span style="color:${pct > 0 ? "#15803d" : "#b91c1c"}">${pct > 0 ? "▲" : "▼"} ${Math.abs(pct)}% vs. ${vs}</span>`
}

const section = (title: string, inner: string) =>
  `<h3 style="margin:28px 0 10px;font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#71717a">${esc(title)}</h3>${inner}`

/** Grilla de indicadores de a 2 por fila (tablas: es lo que mejor anda en los clientes de mail). */
function tiles(items: { label: string; value: string; note?: string }[]) {
  const cells = items.map(
    (i) => `<td width="50%" valign="top" style="padding:6px"><div style="background:#f4f4f5;border-radius:8px;padding:14px">
<div style="font-size:12px;color:#71717a">${esc(i.label)}</div>
<div style="font-size:22px;font-weight:bold;margin-top:4px">${esc(i.value)}</div>
${i.note ? `<div style="font-size:12px;margin-top:4px">${i.note}</div>` : ""}</div></td>`,
  )
  const rows: string[] = []
  for (let i = 0; i < cells.length; i += 2) rows.push(`<tr>${cells[i]}${cells[i + 1] ?? '<td width="50%"></td>'}</tr>`)
  return `<table width="100%" cellpadding="0" cellspacing="0" style="margin:0 -6px">${rows.join("")}</table>`
}

function list(rows: [string, string][]) {
  return `<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${rows
    .map(([a, b]) => `<tr><td style="padding:8px 0;border-bottom:1px solid #f4f4f5">${a}</td><td align="right" style="padding:8px 0;border-bottom:1px solid #f4f4f5;white-space:nowrap;color:#52525b">${b}</td></tr>`)
    .join("")}</table>`
}

const button = (href: string, label: string, color: string) =>
  `<a href="${href}" style="display:inline-block;background:${color};color:#fff;text-decoration:none;font-weight:bold;font-size:14px;padding:10px 16px;border-radius:8px;margin:4px 8px 4px 0">${esc(label)}</a>`

export function renderDailyReport(store: ReportStore, r: Awaited<ReturnType<typeof buildDailyReport>>) {
  const url = storeUrl(store)
  const color = (store.branding as { colors?: { primary?: string } })?.colors?.primary || "#18181b"
  const sells = effectiveSales(store.plan, store.sales_mode) !== "catalog" || r.orders.count > 0
  const vs = shortLabel(r.lastWeek)
  const parts: string[] = []

  const quiet = !r.orders.count && !r.inquiries && !r.whatsapp && !r.phone && !r.customers && !r.views?.visits
  parts.push(
    `<p style="margin:0;color:#52525b">Resumen del <b>${esc(dayLabel(r.day))}</b>${quiet ? ". Ayer no hubo movimientos en la tienda." : ", comparado con el mismo día de la semana pasada."}</p>`,
  )

  if (sells) {
    const avg = r.orders.count ? main(r.orders.revenue) / r.orders.count : 0
    const prevAvg = r.prevOrders.count ? main(r.prevOrders.revenue) / r.prevOrders.count : 0
    parts.push(
      section(
        "Ventas",
        tiles([
          { label: "Pedidos", value: num(r.orders.count), note: delta(r.orders.count, r.prevOrders.count, vs) },
          { label: "Facturación", value: money(r.orders.revenue), note: delta(main(r.orders.revenue), main(r.prevOrders.revenue), vs) },
          { label: "Ticket promedio", value: ars(avg), note: r.orders.count ? delta(avg, prevAvg, vs) : undefined },
          { label: "Pagados / pendientes", value: `${num(r.orders.paid)} / ${num(r.orders.count - r.orders.paid)}` },
        ]),
      ),
    )
    if (r.top.length) parts.push(section("Más vendidos", list(r.top.map(([name, v]) => [esc(name), `${num(v.qty)} u. · ${ars(v.total)}`]))))
  }

  if (r.views) {
    const conv = r.views.visits && sells ? `${((r.orders.count / r.views.visits) * 100).toLocaleString("es-AR", { maximumFractionDigits: 1 })}%` : null
    parts.push(
      section(
        "Visitas",
        tiles([
          { label: "Visitas", value: num(r.views.visits), note: r.prevViews ? delta(r.views.visits, r.prevViews.visits, vs) : undefined },
          { label: "Páginas vistas", value: num(r.views.views), note: r.prevViews ? delta(r.views.views, r.prevViews.views, vs) : undefined },
          ...(conv ? [{ label: "Conversión", value: conv, note: '<span style="color:#71717a">pedidos / visitas</span>' }] : []),
        ]) + (r.views.top.length ? `<div style="margin-top:8px">${list(r.views.top.map(([p, v]) => [`<a href="${url}${esc(p)}" style="color:#18181b">${esc(p === "/" ? "Inicio" : p)}</a>`, `${num(v)} vistas`]))}</div>` : ""),
      ),
    )
  }

  parts.push(
    section(
      "Interés",
      tiles([
        { label: "Consultas nuevas", value: num(r.inquiries) },
        { label: "Clics en WhatsApp", value: num(r.whatsapp) },
        { label: "Clics en teléfono", value: num(r.phone) },
        { label: "Clientes nuevos", value: num(r.customers) },
      ]),
    ),
  )

  const todo: [string, string][] = []
  if (sells && r.open) todo.push([`<a href="${url}/admin/pedidos" style="color:#18181b">Pedidos sin despachar</a>`, `<b>${num(r.open)}</b>`])
  if (r.unanswered) todo.push([`<a href="${url}/admin/consultas" style="color:#18181b">Consultas sin responder</a>`, `<b>${num(r.unanswered)}</b>`])
  if (r.outOfStock) todo.push([`<a href="${url}/admin/productos" style="color:#18181b">Productos sin stock publicados</a>`, `<b>${num(r.outOfStock)}</b>`])
  parts.push(section("Para atender hoy", todo.length ? list(todo) : '<p style="margin:0;color:#52525b">Nada pendiente. ✅</p>'))

  if (r.week) {
    const w = r.week
    parts.push(
      section(
        "La semana pasada (lunes a domingo)",
        tiles([
          ...(sells
            ? [
                { label: "Pedidos", value: num(w.orders.count), note: delta(w.orders.count, w.prev.count, "la semana anterior") },
                { label: "Facturación", value: money(w.orders.revenue), note: delta(main(w.orders.revenue), main(w.prev.revenue), "la semana anterior") },
              ]
            : []),
          ...(w.views ? [{ label: "Visitas", value: num(w.views.visits), note: w.prevViews ? delta(w.views.visits, w.prevViews.visits, "la semana anterior") : undefined }] : []),
        ]),
      ),
    )
  }

  parts.push(`<p style="margin:28px 0 0">${button(`${url}/admin`, "Abrir el panel", color)}</p>`)

  const subject = sells
    ? `${store.name} · ${shortLabel(r.day)}: ${r.orders.count} ${r.orders.count === 1 ? "pedido" : "pedidos"}, ${money(r.orders.revenue)}`
    : `${store.name} · ${shortLabel(r.day)}: ${r.inquiries} ${r.inquiries === 1 ? "consulta" : "consultas"}${r.views ? `, ${r.views.visits} visitas` : ""}`

  const html = mailLayout({
    storeName: store.name,
    color,
    title: "Reporte diario",
    body: parts.join(""),
    footer: "Recibís este reporte todos los días a las 8. Para cambiar los destinatarios, escribinos.",
  })

  const text = [
    `Reporte diario · ${store.name} · ${dayLabel(r.day)}`,
    sells ? `Pedidos: ${r.orders.count} · Facturación: ${money(r.orders.revenue)} · Pagados: ${r.orders.paid}` : "",
    r.views ? `Visitas: ${r.views.visits} · Páginas vistas: ${r.views.views}` : "",
    `Consultas nuevas: ${r.inquiries} · WhatsApp: ${r.whatsapp} · Teléfono: ${r.phone} · Clientes nuevos: ${r.customers}`,
    `Para atender: ${sells ? `${r.open} pedidos sin despachar, ` : ""}${r.unanswered} consultas sin responder, ${r.outOfStock} productos sin stock`,
    `Panel: ${url}/admin`,
  ]
    .filter(Boolean)
    .join("\n")

  return { subject, html, text }
}

/* ------------------------------ Envío ------------------------------ */

async function loadStore(storeId: string) {
  const { data, error } = await db().from(T.stores).select(STORE_FIELDS).eq("id", storeId).single()
  if (error) throw error
  return data as unknown as ReportStore
}

export const reportSettings = (row: { reports?: Partial<ReportSettings> | null }): ReportSettings => ({
  daily: !!row.reports?.daily,
  recipients: row.reports?.recipients ?? "",
  lastSentDay: row.reports?.lastSentDay,
})

/** Por qué una tienda no recibe el reporte automático (null = le corresponde). */
export function reportSkipReason(store: ReportStore): string | null {
  const s = reportSettings(store)
  if (!s.daily) return "desactivado"
  if (!planAllowsReports(store.plan)) return "el plan no lo incluye"
  if (store.status !== "active") return "tienda no activa"
  if (isBillingBlocked(store)) return "cobro vencido"
  if (!parseRecipients(s.recipients).valid.length) return "sin destinatarios"
  const mail = merge(defaultMail, store.mail)
  if (!mail.gmailUser || !mail.gmailAppPasswordEnc) return "sin cuenta de Gmail"
  return null
}

/**
 * Arma y manda el reporte de ayer. `to` reemplaza a los destinatarios guardados
 * (para la prueba). Con `markSent` registra el día para no repetirlo si el cron
 * se reintenta.
 */
export async function sendDailyReport(storeId: string, opts: { to?: string[]; markSent?: boolean } = {}) {
  const store = await loadStore(storeId)
  const settings = reportSettings(store)
  const to = opts.to ?? parseRecipients(settings.recipients).valid
  if (!to.length) throw new Error("No hay destinatarios válidos")
  const today = argToday()
  const report = renderDailyReport(store, await buildDailyReport(store, today))
  await sendStoreMail(storeId, { to: to.join(", "), ...report })
  if (opts.markSent) {
    await db().from(T.stores).update({ reports: { ...(store.reports ?? {}), lastSentDay: today } }).eq("id", storeId)
  }
  return { to, subject: report.subject }
}

/** Para el cron: todas las tiendas con el reporte activado. */
export async function storesWithReports() {
  const { data, error } = await db().from(T.stores).select(STORE_FIELDS).eq("reports->>daily", "true")
  if (error) throw error
  return (data ?? []) as unknown as ReportStore[]
}
