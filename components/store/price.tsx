import type { Product } from "@/lib/types"
import { formatPrice } from "@/lib/utils"

export function hasPrice(p: Pick<Product, "price" | "showPrice">) {
  return p.showPrice && p.price !== null && p.price > 0
}

/** Precio con precio tachado y nota (+ IVA) si corresponde. */
export function Price({ product, size = "md", onDark }: { product: Product; size?: "sm" | "md" | "lg"; onDark?: boolean }) {
  if (!hasPrice(product)) return null
  const big = size === "lg" ? "text-4xl" : size === "md" ? "text-2xl" : "text-lg"
  return (
    <div>
      {product.compareAtPrice && product.compareAtPrice > product.price! && (
        <s className={`mr-2 text-sm ${onDark ? "text-on-ink/50" : "text-muted"}`}>{formatPrice(product.compareAtPrice, product.currency)}</s>
      )}
      <span className={`font-display font-bold tabular-nums ${big}`}>{formatPrice(product.price!, product.currency)}</span>
      {product.priceNote && <span className={`ml-1.5 text-sm font-normal ${onDark ? "text-on-ink/50" : "text-muted"}`}>{product.priceNote}</span>}
    </div>
  )
}
