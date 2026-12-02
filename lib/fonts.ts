import { Barlow_Condensed, Inter, Montserrat, Oswald, Playfair_Display, Poppins } from "next/font/google"
import type { FontChoice } from "@/lib/types"

/**
 * Tipografías de títulos disponibles para las tiendas. El texto corrido usa la
 * fuente del sistema (0 KB). Con preload desactivado, el navegador solo baja la
 * fuente que la tienda realmente usa, y `display: swap` evita bloquear el LCP.
 */
const barlow = Barlow_Condensed({ subsets: ["latin"], weight: "700", variable: "--font-barlow", display: "swap", preload: false })
const oswald = Oswald({ subsets: ["latin"], weight: "700", variable: "--font-oswald", display: "swap", preload: false })
const montserrat = Montserrat({ subsets: ["latin"], weight: "800", variable: "--font-montserrat", display: "swap", preload: false })
const poppins = Poppins({ subsets: ["latin"], weight: "700", variable: "--font-poppins", display: "swap", preload: false })
const playfair = Playfair_Display({ subsets: ["latin"], weight: "700", variable: "--font-playfair", display: "swap", preload: false })
const inter = Inter({ subsets: ["latin"], weight: ["700"], variable: "--font-inter", display: "swap", preload: false })

export const fontOptions: { id: FontChoice; label: string; sample: string }[] = [
  { id: "barlow", label: "Barlow Condensed (industrial)", sample: "font-[family-name:var(--font-barlow)]" },
  { id: "oswald", label: "Oswald (impacto)", sample: "font-[family-name:var(--font-oswald)]" },
  { id: "montserrat", label: "Montserrat (moderna)", sample: "font-[family-name:var(--font-montserrat)]" },
  { id: "poppins", label: "Poppins (amigable)", sample: "font-[family-name:var(--font-poppins)]" },
  { id: "playfair", label: "Playfair Display (elegante)", sample: "font-[family-name:var(--font-playfair)]" },
  { id: "inter", label: "Inter (neutra)", sample: "font-[family-name:var(--font-inter)]" },
  { id: "system", label: "Fuente del sistema (0 KB)", sample: "font-sans" },
]

const map = { barlow, oswald, montserrat, poppins, playfair, inter } as const

/** Clase con la variable CSS de la fuente elegida y la regla para --font-display. */
export function fontFor(choice: FontChoice): { className: string; family: string } {
  if (choice === "system" || !(choice in map)) return { className: "", family: "ui-sans-serif, system-ui, sans-serif" }
  const f = map[choice as keyof typeof map]
  return { className: f.variable, family: `${f.style.fontFamily}, ui-sans-serif, sans-serif` }
}

/** Todas las variables: para el panel, donde se previsualizan las opciones. */
export const allFontVariables = Object.values(map)
  .map((f) => f.variable)
  .join(" ")
