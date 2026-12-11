/**
 * Medición del lado del cliente: dataLayer (GTM / GA4 / Ads / Meta Pixel) con
 * Consent Mode v2 en modo básico (nada se descarga hasta aceptar), y además un
 * registro propio en ecommerce_events para el tablero de cada tienda.
 */

export type AnalyticsEvent =
  | "whatsapp_open"
  | "whatsapp_click"
  | "phone_click"
  | "email_click"
  | "generate_lead"
  | "search"
  | "compare_view"
  | "finance_request"
  | "favorite_add"
  | "add_to_cart"
  | "begin_checkout"
  | "purchase"

type Params = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
  }
}

/** Eventos que también se guardan en la base (los que le importan al cliente). */
const STORED: AnalyticsEvent[] = ["whatsapp_click", "phone_click", "email_click", "generate_lead", "finance_request"]

export function track(event: AnalyticsEvent, params: Params = {}) {
  if (typeof window === "undefined") return
  window.dataLayer = window.dataLayer ?? []
  window.dataLayer.push({ event, ...params, page_path: window.location.pathname })
  if (event === "generate_lead" || event === "whatsapp_click") window.fbq?.("track", event === "generate_lead" ? "Lead" : "Contact")
  const commerce = { add_to_cart: "AddToCart", begin_checkout: "InitiateCheckout", purchase: "Purchase" } as Partial<Record<AnalyticsEvent, string>>
  if (commerce[event]) window.fbq?.("track", commerce[event], { value: params.value, currency: params.currency ?? "ARS" })

  if (STORED.includes(event)) {
    const body = JSON.stringify({ type: event, path: window.location.pathname, productId: params.productId, meta: params })
    try {
      navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" })) ||
        fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } })
    } catch {}
  }
}

/** Cuenta una página vista (y una visita si es la primera de la sesión). Sin cookies ni datos personales. */
export function trackPageView(path: string) {
  let visit = false
  try {
    visit = !sessionStorage.getItem("visit-v1")
    sessionStorage.setItem("visit-v1", "1")
  } catch {}
  const body = JSON.stringify({ type: "page_view", path, visit })
  try {
    navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" })) ||
      fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } })
  } catch {}
}

export type Consent = { analytics: boolean; ads: boolean; updatedAt: string }
const CONSENT_KEY = "consent-v1"

export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY)
    return raw ? (JSON.parse(raw) as Consent) : null
  } catch {
    return null
  }
}

export function saveConsent(consent: Omit<Consent, "updatedAt">) {
  const value: Consent = { ...consent, updatedAt: new Date().toISOString() }
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(value))
  } catch {}
  window.dispatchEvent(new CustomEvent("consent-change", { detail: value }))
  return value
}

export function consentModeState(c: Pick<Consent, "analytics" | "ads">) {
  const ads = c.ads ? "granted" : "denied"
  return { analytics_storage: c.analytics ? "granted" : "denied", ad_storage: ads, ad_user_data: ads, ad_personalization: ads }
}

const ATTRIBUTION_KEY = "attribution-v1"
const ATTRIBUTION_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "fbclid"]
export type Attribution = Record<string, string>

/** Guarda de dónde vino la visita para adjuntarlo a cada consulta. */
export function captureAttribution() {
  try {
    if (sessionStorage.getItem(ATTRIBUTION_KEY)) return
    const params = new URLSearchParams(window.location.search)
    const data: Attribution = { landing_page: window.location.pathname + window.location.search }
    if (document.referrer && !document.referrer.startsWith(window.location.origin)) data.referrer = document.referrer
    for (const key of ATTRIBUTION_PARAMS) {
      const value = params.get(key)
      if (value) data[key] = value.slice(0, 200)
    }
    sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(data))
  } catch {}
}

export function readAttribution(): Attribution {
  try {
    return JSON.parse(sessionStorage.getItem(ATTRIBUTION_KEY) ?? "{}")
  } catch {
    return {}
  }
}
