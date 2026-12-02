"use client"

import { openConsentSettings } from "@/components/store/consent-banner"

export function CookieSettingsLink({ className, label = "configurar cookies" }: { className?: string; label?: string }) {
  return (
    <button type="button" onClick={openConsentSettings} className={className ?? "underline underline-offset-2"}>
      {label}
    </button>
  )
}
