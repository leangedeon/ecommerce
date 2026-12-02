"use client"

import { useState } from "react"
import { formatPrice } from "@/lib/utils"
import { WhatsappButton } from "@/components/store/ui"
import { useStore } from "@/components/store/store-context"

/** Simulador de financiación indicativo (sistema francés). Tasa y plazos los define cada tienda. */
export function FinanceSimulator({ initialPrice, currency, dark = false }: { initialPrice?: number; currency?: "ARS" | "USD"; dark?: boolean }) {
  const { content } = useStore()
  const f = content.finance
  const cur = currency ?? content.defaultCurrency
  const base = initialPrice ?? (cur === "USD" ? 50000 : 5_000_000)
  const max = Math.max(base * 3, cur === "USD" ? 250000 : 50_000_000)
  const step = cur === "USD" ? 500 : 50_000
  const terms = f.terms.length ? f.terms : [12, 24, 36]
  const [price, setPrice] = useState(base)
  const [down, setDown] = useState(f.downPayment)
  const [term, setTerm] = useState(terms[Math.floor(terms.length / 2)])

  const principal = price * (1 - down / 100)
  const r = f.annualRate / 100 / 12
  const installment = r === 0 ? principal / term : (principal * r) / (1 - Math.pow(1 + r, -term))
  const fmt = (v: number) => formatPrice(Math.round(v), cur)
  const tone = dark ? "text-on-ink" : "text-text"
  const sub = dark ? "text-on-ink/60" : "text-muted"

  return (
    <div className={`grid gap-8 rounded-brand p-5 md:grid-cols-[1.3fr_1fr] md:p-8 ${dark ? "bg-ink-2 ring-1 ring-on-ink/10" : "bg-surface ring-1 ring-line"}`}>
      <div className="space-y-7">
        <Slider label="Valor" value={fmt(price)} sub={sub} tone={tone}>
          <input type="range" aria-label="Valor a financiar" min={step * 10} max={max} step={step} value={price} onChange={(e) => setPrice(+e.target.value)} className="h-8 w-full accent-[var(--signal)]" />
        </Slider>
        <Slider label="Anticipo" value={`${down}% · ${fmt(price * (down / 100))}`} sub={sub} tone={tone}>
          <input type="range" aria-label="Porcentaje de anticipo" min={0} max={70} step={5} value={down} onChange={(e) => setDown(+e.target.value)} className="h-8 w-full accent-[var(--signal)]" />
        </Slider>
        <div>
          <div className={`mb-2 text-sm ${sub}`}>Plazo</div>
          <div className="grid grid-cols-4 gap-2">
            {terms.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTerm(t)}
                aria-pressed={term === t}
                className={`min-h-11 rounded-brand text-sm font-semibold transition-colors ${term === t ? "bg-signal text-signal-ink" : dark ? "bg-on-ink/5 text-on-ink hover:bg-on-ink/10" : "bg-paper hover:bg-line"}`}
              >
                {t} m
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={`flex flex-col justify-between rounded-brand p-5 md:p-6 ${dark ? "bg-ink" : "bg-paper"}`}>
        <div>
          <div className={`text-sm ${sub}`}>Cuota mensual estimada</div>
          <div className={`mt-1 font-display text-5xl font-bold tabular-nums md:text-6xl ${tone}`}>{fmt(installment)}</div>
          <div className={`mt-2 text-xs ${sub}`}>
            {term} cuotas · TNA ref. {f.annualRate}% · {f.note}
          </div>
        </div>
        <WhatsappButton event="finance_request" text={`Quiero financiar ${fmt(price)} con ${down}% de anticipo en ${term} cuotas.`} className="mt-6 w-full">
          Solicitar esta financiación
        </WhatsappButton>
      </div>
    </div>
  )
}

function Slider({ label, value, sub, tone, children }: { label: string; value: string; sub: string; tone: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className={`text-sm ${sub}`}>{label}</span>
        <span className={`text-right font-semibold tabular-nums ${tone}`}>{value}</span>
      </div>
      {children}
    </div>
  )
}
