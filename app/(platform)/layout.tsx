import type React from "react"
import type { Metadata, Viewport } from "next"
import "../globals.css"
import { allFontVariables } from "@/lib/fonts"
import { platform } from "@/lib/platform"

export const metadata: Metadata = { title: { default: platform.name, template: `%s · ${platform.name}` }, robots: { index: false, follow: false } }
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#18181b" }

/** Layout raíz del host de la plataforma (solo /superadmin). */
export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body className={`${allFontVariables} font-sans antialiased`}>{children}</body>
    </html>
  )
}
