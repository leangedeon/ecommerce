"use client"

import { useState } from "react"
import { ArrowRight, Loader2, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"

async function post(url: string, body?: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.error ?? "Algo salió mal. Probá de nuevo.")
  return d
}

/** Botón que crea la suscripción en Mercado Pago y redirige al pago. */
export function PayButton({ plan, label, variant = "accent", className }: { plan: string; label: string; variant?: "accent" | "dark" | "light"; className?: string }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  return (
    <div className={className}>
      <button
        type="button"
        disabled={loading}
        onClick={async () => {
          setError("")
          setLoading(true)
          try {
            const d = await post("/api/billing/checkout", { plan })
            window.location.href = d.url
          } catch (e) {
            setError((e as Error).message)
            setLoading(false)
          }
        }}
        className={cn(
          "group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 font-semibold transition-transform enabled:hover:-translate-y-0.5 disabled:opacity-60",
          variant === "accent" && "bg-[var(--lp-accent)] text-white",
          variant === "dark" && "bg-[var(--lp-ink)] text-white",
          variant === "light" && "bg-white text-[var(--lp-ink)] ring-1 ring-[var(--lp-line)]",
        )}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {label}
        {!loading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-[#b5402a]">{error}</p>}
    </div>
  )
}

export function CancelSubscription({ until }: { until: string | null }) {
  const [step, setStep] = useState<"idle" | "confirm" | "loading">("idle")
  const [error, setError] = useState("")
  if (step === "idle")
    return (
      <button type="button" onClick={() => setStep("confirm")} className="text-sm font-medium text-[var(--lp-muted)] underline underline-offset-4 hover:text-[var(--lp-ink)]">
        Cancelar suscripción
      </button>
    )
  return (
    <div className="rounded-2xl bg-[#fdf0eb] p-4 text-[15px]">
      <p>
        ¿Cancelar el débito automático? Tu tienda sigue online {until ? <>hasta el <b>{until}</b></> : "hasta el fin del período pago"} y después se pausa. Tus datos quedan guardados.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={step === "loading"}
          onClick={async () => {
            setStep("loading")
            try {
              await post("/api/billing/cancel")
              window.location.reload()
            } catch (e) {
              setError((e as Error).message)
              setStep("confirm")
            }
          }}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#b5402a] px-4 font-semibold text-white disabled:opacity-60"
        >
          {step === "loading" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Sí, cancelar
        </button>
        <button type="button" onClick={() => setStep("idle")} className="inline-flex h-10 items-center rounded-full bg-white px-4 font-semibold ring-1 ring-[var(--lp-line)]">
          No, seguir
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-[#b5402a]">{error}</p>}
    </div>
  )
}

export function OwnerLogout() {
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch("/api/owner/logout", { method: "POST" })
        window.location.href = "/"
      }}
      className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold hover:bg-[var(--lp-paper-2)]"
    >
      <LogOut className="h-4 w-4" aria-hidden="true" /> Salir
    </button>
  )
}
