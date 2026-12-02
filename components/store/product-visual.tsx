import {
  Armchair, Backpack, Bed, Bird, Bone, Cat, Coffee, Compass, Dog, Droplets, Fish, Flame, Flashlight, Flower2, Footprints, Frame, Gem,
  Lamp, LampFloor, Mountain, Package, PawPrint, Pill, Shirt, Snowflake, Sofa, Tent, Utensils, Wine, type LucideIcon,
} from "lucide-react"
import type { Product } from "@/lib/types"
import { cn } from "@/lib/utils"

/**
 * Imagen para productos sin foto. Dos estilos, según la marca de la tienda:
 *  - "poster": afiche oscuro con el modelo (rubros técnicos, como Reyma).
 *  - "soft": fondo suave del color de marca con un ícono del tipo de producto.
 * El estilo lo define <body data-ph> (ver layout de la tienda), así este
 * componente no necesita recibir la tienda. Es SVG/CSS puro: 0 KB de imagen.
 */

const iconRules: [RegExp, LucideIcon][] = [
  [/sof[aá]|sill[oó]n|puff/i, Sofa],
  [/silla|banqueta|butaca/i, Armchair],
  [/l[aá]mpara de pie|pie de luz/i, LampFloor],
  [/l[aá]mpara|ilumin|velador|colgante/i, Lamp],
  [/cama|respaldo|colch|s[aá]bana|dormitorio/i, Bed],
  [/mesa|aparador|vajilla|comedor/i, Utensils],
  [/cuadro|espejo|marco/i, Frame],
  [/planta|maceta|florero/i, Flower2],
  [/vela|aroma|difusor/i, Flame],
  [/taza|caf[eé]/i, Coffee],
  [/copa|vino/i, Wine],
  [/campera|buzo|remera|pantal|ropa|polar|abrigo/i, Shirt],
  [/mochila|bolso/i, Backpack],
  [/carpa|refugio/i, Tent],
  [/bota|zapatilla|calzado/i, Footprints],
  [/linterna|frontal/i, Flashlight],
  [/bolsa de dormir|t[eé]rmic|nieve|invierno/i, Snowflake],
  [/br[uú]jula|navega|gps/i, Compass],
  [/bast[oó]n|trekking|monta/i, Mountain],
  [/perro|canino|cachorro/i, Dog],
  [/gato|felino|arena/i, Cat],
  [/hueso|snack|premio/i, Bone],
  [/pez|acuario/i, Fish],
  [/ave|p[aá]jaro/i, Bird],
  [/pipeta|antipulga|vitamina|salud|medic/i, Pill],
  [/bebedero|agua|fuente/i, Droplets],
  [/collar|correa|juguete|accesorio|mascota/i, PawPrint],
  [/joya|anillo|aro/i, Gem],
]

export function iconFor(text: string): LucideIcon {
  return iconRules.find(([re]) => re.test(text))?.[1] ?? Package
}

export function ProductVisual({ product, size = "md", className }: { product: Pick<Product, "name" | "model" | "productType" | "brand">; size?: "md" | "lg"; className?: string }) {
  const label = product.model || product.name
  const Icon = iconFor(`${product.productType} ${product.name}`)
  return (
    <div className={cn("group/pv relative overflow-hidden", className)} aria-hidden="true">
      {/* Estilo afiche */}
      <div className="absolute inset-0 bg-ink text-on-ink blueprint-grid in-data-[ph=soft]:hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,color-mix(in_oklab,var(--signal)_28%,transparent),transparent_60%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1.5 brand-stripes opacity-80" />
        <div className="relative flex h-full flex-col justify-between p-5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-on-ink/50">{product.brand?.name ?? product.productType}</span>
          <span className={cn("font-display font-bold leading-none text-on-ink/90", size === "lg" ? "text-6xl md:text-7xl" : "text-4xl")}>{label}</span>
          <span className="text-xs text-on-ink/50">{product.productType}</span>
        </div>
      </div>
      {/* Estilo suave */}
      <div className="absolute inset-0 hidden place-items-center bg-[color-mix(in_oklab,var(--signal)_14%,var(--surface))] in-data-[ph=soft]:grid">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklab,var(--surface)_70%,transparent),transparent_65%)]" />
        <Icon className={cn("relative text-signal-strong opacity-80", size === "lg" ? "h-28 w-28 md:h-36 md:w-36" : "h-16 w-16")} strokeWidth={1.25} />
        {product.brand && <span className="absolute left-4 top-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{product.brand.name}</span>}
      </div>
    </div>
  )
}
