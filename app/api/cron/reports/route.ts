import { NextResponse } from "next/server"
import { argToday, reportSettings, reportSkipReason, sendDailyReport, storesWithReports } from "@/lib/reports"

export const maxDuration = 300

/**
 * Cron diario (vercel.json, 11:00 UTC = 8:00 en Argentina): manda el reporte
 * de ventas y visitas de ayer a las tiendas Premium/Enterprise que lo tienen
 * activado. Vercel manda "Authorization: Bearer CRON_SECRET".
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new NextResponse("No autorizado", { status: 401 })

  let stores
  try {
    stores = await storesWithReports()
  } catch (e) {
    // 42703: todavía no se corrió la migración 005 (no existe la columna reports).
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }

  const today = argToday()
  const results: { slug: string; sent?: number; skipped?: string; error?: string }[] = []
  for (const s of stores) {
    const skip = reportSkipReason(s) ?? (reportSettings(s).lastSentDay === today ? "ya enviado hoy" : null)
    if (skip) {
      results.push({ slug: s.slug, skipped: skip })
      continue
    }
    try {
      const r = await sendDailyReport(s.id, { markSent: true })
      results.push({ slug: s.slug, sent: r.to.length })
    } catch (e) {
      results.push({ slug: s.slug, error: (e as Error).message })
    }
  }
  return NextResponse.json({ ok: true, checked: results.length, results })
}
