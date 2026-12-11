"use client"

import Script from "next/script"
import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { captureAttribution, consentModeState, readConsent, track, trackPageView, type Consent } from "@/lib/analytics"
import { useStore } from "@/components/store/store-context"

/**
 * Carga GTM / GA4 / Google Ads / Meta Pixel de la tienda solo con consentimiento,
 * y mide los clics de contacto de todo el sitio con un único listener.
 */
export function Analytics() {
  const { seo, modules } = useStore()
  const [consent, setConsent] = useState<Consent | null>(null)
  const pathname = usePathname()

  // Contador propio de visitas (anónimo, sin cookies): no depende del consentimiento.
  useEffect(() => {
    if (pathname) trackPageView(pathname)
  }, [pathname])

  useEffect(() => {
    captureAttribution()
    setConsent(modules.consentBanner ? readConsent() : { analytics: true, ads: true, updatedAt: "" })
    const onChange = (e: Event) => {
      const c = (e as CustomEvent<Consent>).detail
      setConsent(c)
      window.gtag?.("consent", "update", consentModeState(c))
    }
    window.addEventListener("consent-change", onChange)

    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest?.("a[href]") as HTMLAnchorElement | null
      if (!link) return
      const href = link.getAttribute("href") ?? ""
      const location = link.closest("header") ? "header" : link.closest("footer") ? "footer" : (link.closest("[data-track-section]")?.getAttribute("data-track-section") ?? "content")
      if (href.startsWith("tel:")) track("phone_click", { location })
      else if (href.startsWith("mailto:")) track("email_click", { location })
      else if (href.includes("wa.me/")) track("whatsapp_click", { location })
    }
    document.addEventListener("click", onClick)
    return () => {
      window.removeEventListener("consent-change", onChange)
      document.removeEventListener("click", onClick)
    }
  }, [modules.consentBanner])

  const { gtmId, gaId, googleAdsId: adsId, metaPixelId } = seo
  if (!(gtmId || gaId || adsId || metaPixelId) || !consent || (!consent.analytics && !consent.ads)) return null
  const state = JSON.stringify(consentModeState(consent))
  const gtagId = gaId || adsId

  return (
    <>
      <Script id="consent-defaults" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('consent','default',${state});`}
      </Script>
      {gtmId ? (
        <Script id="gtm" strategy="lazyOnload">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`}
        </Script>
      ) : gtagId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gtagId)}`} strategy="lazyOnload" />
          <Script id="gtag-config" strategy="lazyOnload">
            {`gtag('js',new Date());${gaId ? `gtag('config',${JSON.stringify(gaId)});` : ""}${adsId ? `gtag('config',${JSON.stringify(adsId)});` : ""}`}
          </Script>
        </>
      ) : null}
      {metaPixelId && consent.ads && (
        <Script id="meta-pixel" strategy="lazyOnload">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(metaPixelId)});fbq('track','PageView');`}
        </Script>
      )}
    </>
  )
}
