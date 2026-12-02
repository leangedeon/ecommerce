"use client"

import Link from "next/link"
import { forwardRef, useId } from "react"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Kit de UI de los paneles (admin de tienda y superadmin). Paleta neutra con el
 * color de marca como acento, áreas táctiles de 44 px y campos de 16 px para
 * que iOS no haga zoom al enfocar.
 */

export function PageHeader({ title, lead, actions, back }: { title: string; lead?: string; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex min-h-8 items-center text-sm text-zinc-500 hover:text-zinc-900">
            ← {back.label}
          </Link>
        )}
        <h1 className="truncate text-2xl font-bold tracking-tight text-zinc-900 md:text-3xl">{title}</h1>
        {lead && <p className="mt-1 text-sm text-zinc-500">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Card({ title, description, children, className, actions }: { title?: string; description?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={cn("rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-200 md:p-6", className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-base font-semibold text-zinc-900">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-zinc-500">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" | "ghost"; loading?: boolean; size?: "md" | "sm" }

const btn = (variant: BtnProps["variant"] = "primary", size: BtnProps["size"] = "md") =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    size === "md" ? "h-11 px-4 text-sm" : "h-9 px-3 text-xs",
    variant === "primary" && "bg-zinc-900 text-white hover:bg-zinc-800",
    variant === "secondary" && "bg-white text-zinc-900 ring-1 ring-zinc-300 hover:bg-zinc-50",
    variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
    variant === "ghost" && "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
  )

export function Button({ variant, loading, size, className, children, ...rest }: BtnProps) {
  return (
    <button className={cn(btn(variant, size), className)} disabled={loading || rest.disabled} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

export function LinkButton({ href, variant, size, className, children, ...rest }: { href: string; variant?: BtnProps["variant"]; size?: BtnProps["size"]; className?: string; children: React.ReactNode } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link href={href} className={cn(btn(variant, size), className)} {...rest}>
      {children}
    </Link>
  )
}

const inputCls = "w-full rounded-lg bg-white px-3 text-base text-zinc-900 outline-none ring-1 ring-zinc-300 placeholder:text-zinc-400 focus:ring-2 focus:ring-zinc-900 disabled:bg-zinc-100 md:text-sm"

export function Field({ label, hint, error, children, className }: { label: string; hint?: React.ReactNode; error?: string; children: (id: string) => React.ReactNode; className?: string }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-zinc-800">
        {label}
      </label>
      <div className="mt-1.5">{children(id)}</div>
      {hint && !error && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...rest }, ref) {
  return <input ref={ref} className={cn(inputCls, "h-11", className)} {...rest} />
})

export function Textarea({ className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputCls, "py-2.5 leading-relaxed", className)} rows={rest.rows ?? 4} {...rest} />
}

export function Select({ className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(inputCls, "h-11 pr-8", className)} {...rest}>
      {children}
    </select>
  )
}

/** Campo de texto con etiqueta en una sola llamada. */
export function TextField({ label, hint, value, onChange, multiline, className, ...rest }: { label: string; hint?: React.ReactNode; value: string; onChange: (v: string) => void; multiline?: boolean | number } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <Field label={label} hint={hint} className={className}>
      {(id) =>
        multiline ? (
          <Textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} rows={typeof multiline === "number" ? multiline : 4} placeholder={rest.placeholder} />
        ) : (
          <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
        )
      }
    </Field>
  )
}

export function Toggle({ label, description, checked, onChange, disabled }: { label: string; description?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-center justify-between gap-4 py-1", disabled && "cursor-not-allowed opacity-60")}>
      <span>
        <span className="block text-sm font-medium text-zinc-800">{label}</span>
        {description && <span className="block text-xs text-zinc-500">{description}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-7 w-12 rounded-full bg-zinc-300 transition-colors peer-checked:bg-zinc-900 peer-focus-visible:ring-2 peer-focus-visible:ring-zinc-900 peer-focus-visible:ring-offset-2" />
        <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  )
}

export function Badge({ children, tone = "zinc" }: { children: React.ReactNode; tone?: "zinc" | "green" | "amber" | "red" | "blue" }) {
  const tones = {
    zinc: "bg-zinc-100 text-zinc-700",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    amber: "bg-amber-50 text-amber-800 ring-amber-200",
    red: "bg-red-50 text-red-700 ring-red-200",
    blue: "bg-blue-50 text-blue-700 ring-blue-200",
  }
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-transparent", tones[tone])}>{children}</span>
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-zinc-200 bg-white px-6 py-12 text-center">
      <p className="font-semibold text-zinc-900">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** Barra de guardado fija abajo en mobile (siempre a mano con el pulgar), en línea en desktop. */
export function SaveBar({ saving, onSave, message, error, extra, label = "Guardar cambios" }: { saving: boolean; onSave?: () => void; message?: string; error?: string; extra?: React.ReactNode; label?: string }) {
  return (
    <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 -mx-4 mt-6 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
      <div className="flex items-center justify-end gap-3">
        <span className="mr-auto text-sm" aria-live="polite">
          {error ? <span className="text-red-600">{error}</span> : message ? <span className="text-emerald-700">{message}</span> : null}
        </span>
        {extra}
        <Button type={onSave ? "button" : "submit"} onClick={onSave} loading={saving}>
          {label}
        </Button>
      </div>
    </div>
  )
}
