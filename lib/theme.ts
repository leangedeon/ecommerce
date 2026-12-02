import type { Branding } from "@/lib/types"

/**
 * Convierte la marca de una tienda en las variables CSS que usa todo el sitio.
 * Los tokens se llaman igual que en Reyma (ink, signal, paper…): `signal` es el
 * color de marca y `ink` el fondo oscuro. Los tonos derivados y el color de
 * texto sobre la marca se calculan acá, así el superadmin elige 5 colores y el
 * contraste queda siempre legible (WCAG AA).
 */

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

function rgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "")
  if (h.length === 3) h = h.split("").map((c) => c + c).join("")
  const n = parseInt(h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

function mix(a: string, b: string, weight: number) {
  const [r1, g1, b1] = rgb(a)
  const [r2, g2, b2] = rgb(b)
  const m = (x: number, y: number) => Math.round(x * (1 - weight) + y * weight)
  return `#${[m(r1, r2), m(g1, g2), m(b1, b2)].map((v) => v.toString(16).padStart(2, "0")).join("")}`
}

/** Texto legible sobre un fondo: casi negro o blanco, el de mejor contraste. */
export function readableOn(bg: string) {
  const dark = mix(bg, "#000000", 0.88)
  return contrast(bg, dark) >= contrast(bg, "#ffffff") ? dark : "#ffffff"
}

const safe = (v: string, fallback: string) => (HEX.test(v ?? "") ? v : fallback)

const radii = { none: "0px", sm: "0.25rem", md: "0.5rem", lg: "0.9rem" }

export function themeVars(b: Branding): Record<string, string> {
  const primary = safe(b.colors.primary, "#2563eb")
  const dark = safe(b.colors.dark, "#0f172a")
  const paper = safe(b.colors.paper, "#f8fafc")
  const surface = safe(b.colors.surface, "#ffffff")
  const text = safe(b.colors.text, "#0f172a")
  // Color de marca usado como texto sobre fondo claro (links, íconos): si el
  // amarillo no contrasta sobre blanco, lo oscurecemos hasta que sí.
  // Se usa en textos chicos: pedimos 4.5:1 (WCAG AA) contra las tarjetas y el fondo.
  let primaryOnLight = primary
  const towards = luminance(surface) > 0.5 ? "#000000" : "#ffffff"
  for (let w = 0.05; (contrast(primaryOnLight, surface) < 4.5 || contrast(primaryOnLight, paper) < 4.5) && w <= 0.95; w += 0.05) primaryOnLight = mix(primary, towards, w)

  return {
    "--ink": dark,
    "--ink-2": mix(dark, "#ffffff", 0.05),
    "--ink-3": mix(dark, "#ffffff", 0.12),
    "--on-ink": readableOn(dark),
    "--paper": paper,
    "--surface": surface,
    "--text": text,
    "--muted": mix(text, paper, 0.38),
    "--line": mix(paper, text, 0.1),
    "--steel": mix(text, paper, 0.5),
    "--signal": primary,
    "--signal-ink": readableOn(primary),
    "--signal-soft": mix(primary, "#ffffff", 0.82),
    "--signal-strong": primaryOnLight,
    "--radius": radii[b.radius] ?? radii.md,
    "--heading-case": b.uppercaseHeadings ? "uppercase" : "none",
  }
}

export function themeCss(b: Branding) {
  const vars = Object.entries(themeVars(b))
    .map(([k, v]) => `${k}:${v}`)
    .join(";")
  return `:root{${vars}}`
}
