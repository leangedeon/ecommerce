"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { CheckCircle2, Loader2 } from "lucide-react"
import { PROVINCES, hasErrors, validateContact, type ContactData, type ContactErrors } from "@/lib/contact"
import { readAttribution, track } from "@/lib/analytics"
import { useStore } from "@/components/store/store-context"
import { whatsappLink, cn } from "@/lib/utils"

const empty: ContactData = { reason: "", name: "", company: "", email: "", phone: "", province: "", product: "", productId: "", message: "", consent: false }

export function ContactForm({ prefill, compact }: { prefill?: { name?: string; email?: string; phone?: string }; compact?: boolean }) {
  const store = useStore()
  const reasons = [...store.contact.whatsappAreas.map((a) => a.label), "Otro"]
  const [data, setData] = useState<ContactData>({ ...empty, reason: reasons[0], ...prefill })
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle")
  const formRef = useRef<HTMLFormElement>(null)

  // Precarga desde la URL: /contacto?motivo=Repuestos&producto=…&pid=…
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    const reason = p.get("motivo")
    const product = p.get("producto")?.slice(0, 150)
    setData((d) => ({
      ...d,
      reason: reason && reasons.includes(reason) ? reason : d.reason,
      product: product ?? d.product,
      productId: p.get("pid")?.slice(0, 40) ?? d.productId,
      message: product ? `Quiero consultar por ${product}.` : d.message,
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const set = <K extends keyof ContactData>(key: K, value: ContactData[K]) => {
    setData((d) => ({ ...d, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col items-start rounded-brand bg-surface p-6 ring-1 ring-line md:p-10">
        <CheckCircle2 className="h-10 w-10 text-ok" aria-hidden="true" />
        <h2 className="mt-4 font-display text-3xl font-bold">¡Recibimos tu consulta!</h2>
        <p className="mt-2 text-muted">Te vamos a responder a {data.email} a la brevedad.</p>
        {store.contact.whatsapp && (
          <a href={whatsappLink(store.contact.whatsapp, `Hola! Acabo de enviar una consulta por la web (${data.reason}).`)} className="mt-6 text-sm font-semibold underline underline-offset-4">
            ¿Es urgente? Seguimos por WhatsApp
          </a>
        )}
      </div>
    )
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = validateContact(data)
    if (hasErrors(found)) {
      setErrors(found)
      formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus()
      return
    }
    setStatus("sending")
    try {
      const website = (formRef.current?.elements.namedItem("website") as HTMLInputElement | null)?.value ?? ""
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, website, attribution: readAttribution(), page: window.location.pathname }),
      })
      const result = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErrors(result.errors ?? { form: result.error ?? "No pudimos enviar tu consulta. Probá de nuevo." })
        setStatus("idle")
        return
      }
      track("generate_lead", { reason: data.reason, product: data.product || undefined, productId: data.productId || undefined })
      setStatus("sent")
    } catch {
      setErrors({ form: "Sin conexión. Revisá tu internet y probá de nuevo." })
      setStatus("idle")
    }
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className={cn("rounded-brand bg-surface ring-1 ring-line", compact ? "p-5" : "p-5 md:p-10")}>
      {reasons.length > 2 && (
        <fieldset>
          <legend className="text-sm font-semibold">¿Sobre qué es tu consulta?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {reasons.map((r) => (
              <label
                key={r}
                className={`flex min-h-10 cursor-pointer items-center rounded-full px-4 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal ${data.reason === r ? "bg-ink text-on-ink" : "bg-paper hover:bg-line"}`}
              >
                <input type="radio" name="reason" value={r} checked={data.reason === r} onChange={() => set("reason", r)} className="sr-only" />
                {r}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-6 grid gap-4 md:mt-8 md:grid-cols-2 md:gap-5">
        <Field label="Nombre y apellido" name="name" value={data.name} onChange={(v) => set("name", v)} error={errors.name} autoComplete="name" required />
        <Field label="Empresa (opcional)" name="company" value={data.company} onChange={(v) => set("company", v)} autoComplete="organization" />
        <Field label="Email" name="email" type="email" value={data.email} onChange={(v) => set("email", v)} error={errors.email} autoComplete="email" inputMode="email" required />
        <Field label="Teléfono / WhatsApp" name="phone" type="tel" value={data.phone} onChange={(v) => set("phone", v)} error={errors.phone} autoComplete="tel" inputMode="tel" placeholder="11 2345-6789" required />
        <label className="block">
          <span className="text-sm font-medium">Provincia</span>
          <select name="province" value={data.province} onChange={(e) => set("province", e.target.value)} className="mt-1.5 h-12 w-full rounded-brand bg-paper px-3 text-base outline-none ring-1 ring-line focus:ring-2 focus:ring-signal">
            <option value="">Elegí una opción</option>
            {PROVINCES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <Field label="Producto de interés (opcional)" name="product" value={data.product} onChange={(v) => set("product", v)} />
        <label className="block md:col-span-2">
          <span className="text-sm font-medium">
            Mensaje <span className="text-danger">*</span>
          </span>
          <textarea
            name="message"
            rows={5}
            value={data.message}
            onChange={(e) => set("message", e.target.value)}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "message-error" : undefined}
            className="mt-1.5 w-full rounded-brand bg-paper p-3 text-base outline-none ring-1 ring-line focus:ring-2 focus:ring-signal"
          />
          {errors.message && <span id="message-error" className="mt-1 block text-sm text-danger">{errors.message}</span>}
        </label>
      </div>

      {/* Honeypot anti-spam: invisible para personas. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <label className="mt-6 flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" checked={data.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--signal)]" />
        <span>
          Acepto que usen mis datos para responder esta consulta, según la{" "}
          <Link href="/privacidad" className="underline underline-offset-2">política de privacidad</Link>.
          {errors.consent && <span className="mt-1 block text-danger">{errors.consent}</span>}
        </span>
      </label>

      {errors.form && <p role="alert" className="mt-4 rounded-brand bg-danger/10 p-3 text-sm text-danger">{errors.form}</p>}

      <button type="submit" disabled={status === "sending"} className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-brand bg-signal px-8 font-semibold text-signal-ink disabled:opacity-60 md:w-auto">
        {status === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {status === "sending" ? "Enviando…" : "Enviar consulta"}
      </button>
    </form>
  )
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  required,
  ...rest
}: { label: string; name: string; value: string; onChange: (v: string) => void; error?: string; required?: boolean } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <label className="block">
      <span className="text-sm font-medium">
        {label} {required && <span className="text-danger">*</span>}
      </span>
      <input
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className="mt-1.5 h-12 w-full rounded-brand bg-paper px-3 text-base outline-none ring-1 ring-line focus:ring-2 focus:ring-signal"
        {...rest}
      />
      {error && <span id={`${name}-error`} className="mt-1 block text-sm text-danger">{error}</span>}
    </label>
  )
}
