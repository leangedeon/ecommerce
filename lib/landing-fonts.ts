import { Bricolage_Grotesque, Instrument_Serif } from "next/font/google"

/** Tipografías de la marca de la plataforma (landing, registro y cuenta). */
export const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-lp-display", display: "swap", weight: ["400", "500", "600", "700", "800"] })
export const serif = Instrument_Serif({ subsets: ["latin"], variable: "--font-lp-serif", display: "swap", weight: "400", style: ["italic", "normal"] })
export const landingFonts = `${display.variable} ${serif.variable}`
