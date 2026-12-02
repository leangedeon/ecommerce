"use client"

import Link from "next/link"
import type React from "react"
import { cn } from "@/lib/utils"
import { openWhatsapp } from "@/components/store/whatsapp-widget"
import { track, type AnalyticsEvent } from "@/lib/analytics"

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted", className)}>
      <span className="h-px w-6 bg-signal" />
      {children}
    </div>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  dark,
  action,
  as: Tag = "h2",
}: {
  eyebrow?: string
  title: React.ReactNode
  lead?: string
  dark?: boolean
  action?: React.ReactNode
  as?: "h1" | "h2"
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 md:mb-14 md:flex-row md:items-end">
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow className={dark ? "text-on-ink/60" : undefined}>{eyebrow}</Eyebrow>}
        <Tag className={cn("mt-3 font-display text-4xl font-bold leading-[0.95] md:text-6xl", dark && "text-on-ink")}>{title}</Tag>
        {lead && <p className={cn("mt-4 text-lg", dark ? "text-on-ink/65" : "text-muted")}>{lead}</p>}
      </div>
      {action}
    </div>
  )
}

export const buttonBase =
  "inline-flex h-12 items-center justify-center gap-2 rounded-brand px-6 text-sm font-semibold transition-transform hover:-translate-y-px active:translate-y-0 disabled:opacity-60"

export function ButtonLink({
  href,
  variant = "signal",
  className,
  children,
}: {
  href: string
  variant?: "signal" | "ghost" | "dark"
  className?: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={cn(
        buttonBase,
        variant === "signal" && "bg-signal text-signal-ink",
        variant === "ghost" && "border border-current/20 hover:border-current/50",
        variant === "dark" && "bg-ink text-on-ink",
        className,
      )}
    >
      {children}
    </Link>
  )
}

export function WhatsappButton({
  area,
  text,
  className,
  event,
  children = "Consultar por WhatsApp",
}: {
  area?: string
  text?: string
  className?: string
  event?: AnalyticsEvent
  children?: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={() => {
        if (event) track(event, { area })
        openWhatsapp({ area, text })
      }}
      className={cn(buttonBase, "bg-wa-strong text-white", className)}
    >
      <WhatsappIcon className="h-5 w-5" />
      {children}
    </button>
  )
}

export function WhatsappIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36A9.42 9.42 0 0 1 2.6 12.05C2.6 6.83 6.84 2.6 12.06 2.6c2.53 0 4.9.99 6.69 2.78a9.38 9.38 0 0 1 2.76 6.68c0 5.21-4.24 9.45-9.46 9.45M20.1 4a11.33 11.33 0 0 0-8.05-3.34C5.78.66.66 5.77.66 12.05c0 2 .52 3.97 1.52 5.7L.56 23.66l6.05-1.59a11.37 11.37 0 0 0 5.44 1.39h.01c6.27 0 11.38-5.11 11.39-11.39 0-3.04-1.18-5.9-3.34-8.06" />
    </svg>
  )
}
