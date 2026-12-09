"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRight, Check, Eye, EyeOff, Loader2, Lock } from "lucide-react"
import { cn } from "@/lib/utils"

type PlanOpt = { id: string; name: string; price: string; tagline: string }

const slugify = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "")

const field = "h-13 w-full rounded-xl bg-white px-4 text-base outline-none ring-1 ring-[var(--lp-line)] transition-shadow placeholder:text-[#a59f93] focus:ring-2 focus:ring-[var(--lp-ink)]"

export function SignupForm({ plans, initialPlan, hostSuffix }: { plans: PlanOpt[]; initialPlan: string; hostSuffix: string }) {
  const [plan, setPlan] = useState(initialPlan)
  const [storeName, setStoreName] = useState("")
  const [slug, setSlug] = useState("")
  const [slugEdited, setSlugEdited] = useState(false)
  const [slugState, setSlugState] = useState<{ checking: boolean; ok?: boolean; problem?: string }>({ checking: false })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const effectiveSlug = slugEdited ? slug : slugify(storeName)

  useEffect(() => {
    clearTimeout(timer.current)
    if (!effectiveSlug) return setSlugState({ checking: false })
    setSlugState({ checking: true })
    timer.current = setTimeout(async () => {
      try {
        const r = await fetch(`/api/signup/slug?s=${encodeURIComponent(effectiveSlug)}`)
        const d = await r.json()
        setSlugState({ checking: false, ok: d.available, problem: d.problem ?? undefined })
      } catch {
        setSlugState({ checking: false })
      }
    }, 350)
    return () => clearTimeout(timer.current)
  }, [effectiveSlug])

  const selected = plans.find((p) => p.id === plan) ?? plans[0]

  return (
    <form
      className="space-y-8"
      onSubmit={async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        const fd = Object.fromEntries(new FormData(e.currentTarget))
        try {
          const r = await fetch("/api/signup", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ ...fd, slug: effectiveSlug, plan, terms: fd.terms === "on" }),
          })
          const d = await r.json().catch(() => ({}))
          if (!r.ok) {
            setError(d.error ?? "Algo salió mal. Probá de nuevo.")
            setLoading(false)
            return
          }
          window.location.href = d.url
        } catch {
          setError("Sin conexión. Probá de nuevo.")
          setLoading(false)
        }
      }}
    >
      <fieldset className="min-w-0 space-y-4">
        <legend className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)]">1 · Tu tienda</legend>
        <label className="block">
          <span className="text-[15px] font-medium">Nombre de tu negocio</span>
          <input name="storeName" required maxLength={80} autoComplete="organization" placeholder="Ej: Lumbre Casa" value={storeName} onChange={(e) => setStoreName(e.target.value)} className={cn(field, "mt-1.5")} />
        </label>
        <div>
          <label htmlFor="slug" className="text-[15px] font-medium">Dirección de tu tienda</label>
          <div className="mt-1.5 flex items-center overflow-hidden rounded-xl bg-white ring-1 ring-[var(--lp-line)] focus-within:ring-2 focus-within:ring-[var(--lp-ink)]">
            <input
              id="slug"
              value={effectiveSlug}
              onChange={(e) => {
                setSlugEdited(true)
                setSlug(slugify(e.target.value))
              }}
              placeholder="tunegocio"
              className="h-13 w-0 min-w-0 flex-1 bg-transparent pl-4 text-base outline-none"
              aria-describedby="slug-help"
            />
            <span className="shrink-0 pr-4 text-sm text-[var(--lp-muted)] sm:text-base">{hostSuffix}</span>
          </div>
          <p id="slug-help" className="mt-1.5 flex min-h-5 items-center gap-1.5 text-sm" aria-live="polite">
            {slugState.checking ? (
              <span className="text-[var(--lp-muted)]">Revisando…</span>
            ) : slugState.ok ? (
              <span className="flex items-center gap-1 text-[#1f7a46]"><Check className="h-4 w-4" aria-hidden="true" /> Disponible</span>
            ) : slugState.problem && effectiveSlug ? (
              <span className="text-[#b5402a]">{slugState.problem}</span>
            ) : (
              <span className="text-[var(--lp-muted)]">Después podés conectar tu propio dominio.</span>
            )}
          </p>
        </div>
      </fieldset>

      <fieldset className="min-w-0 space-y-4">
        <legend className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)]">2 · Tus datos</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-[15px] font-medium">Tu nombre</span>
            <input name="name" required maxLength={120} autoComplete="name" className={cn(field, "mt-1.5")} />
          </label>
          <label className="block">
            <span className="text-[15px] font-medium">WhatsApp <span className="font-normal text-[var(--lp-muted)]">(opcional)</span></span>
            <input name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="11 2345 6789" className={cn(field, "mt-1.5")} />
          </label>
        </div>
        <label className="block">
          <span className="text-[15px] font-medium">Email</span>
          <input name="email" type="email" required autoComplete="email" className={cn(field, "mt-1.5")} />
        </label>
        <label className="block">
          <span className="text-[15px] font-medium">Contraseña</span>
          <span className="relative mt-1.5 block">
            <input name="password" type={show ? "text" : "password"} required minLength={8} autoComplete="new-password" placeholder="Mínimo 8 caracteres" className={cn(field, "pr-12")} />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"} className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center text-[var(--lp-muted)]">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </span>
        </label>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--lp-muted)]">3 · Tu plan</legend>
        <div className={cn("mt-4 grid gap-3", plans.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
          {plans.map((p) => (
            <label key={p.id} className={cn("relative flex cursor-pointer flex-col rounded-2xl p-4 ring-1 transition-all", plan === p.id ? "bg-[var(--lp-ink)] text-white ring-[var(--lp-ink)]" : "bg-white ring-[var(--lp-line)] hover:ring-[var(--lp-ink)]")}>
              <input type="radio" name="planChoice" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} className="sr-only" />
              <span className="font-semibold">{p.name}</span>
              <span className="mt-1 text-lg font-bold tabular-nums">{p.price}<span className={cn("text-sm font-normal", plan === p.id ? "text-white/60" : "text-[var(--lp-muted)]")}>/mes</span></span>
              {plan === p.id && <Check className="absolute right-3 top-3 h-5 w-5 text-[var(--lp-accent)]" aria-hidden="true" />}
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm text-[var(--lp-muted)]">{selected.tagline}</p>
      </fieldset>

      <label className="flex items-start gap-3 text-[15px]">
        <input type="checkbox" name="terms" required className="mt-1 h-5 w-5 shrink-0 accent-[var(--lp-ink)]" />
        <span>Acepto los términos del servicio y el débito automático mensual del plan elegido. Puedo cancelarlo cuando quiera desde mi cuenta.</span>
      </label>

      {error && <p role="alert" className="rounded-xl bg-[#fde7e1] p-4 text-[15px] text-[#8f2a14]">{error}</p>}

      <div>
        <button type="submit" disabled={loading || slugState.ok === false} className="group inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--lp-accent)] text-lg font-semibold text-white shadow-[0_12px_30px_-12px_var(--lp-accent)] transition-transform enabled:hover:-translate-y-0.5 disabled:opacity-60">
          {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : null}
          {loading ? "Creando tu tienda…" : <>Continuar al pago <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" /></>}
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-sm text-[var(--lp-muted)]">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Te llevamos a Mercado Pago para activar el débito de {selected.price} por mes.
        </p>
      </div>
    </form>
  )
}
