import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { Product } from "@/lib/types"
import { ProductVisual } from "@/components/store/product-visual"
import { CompareToggle } from "@/components/store/compare"
import { Price } from "@/components/store/price"
import { stockLabels } from "@/lib/utils"

export function ProductCard({ product, headingLevel = "h3", compare, priority }: { product: Product; headingLevel?: "h2" | "h3"; compare?: boolean; priority?: boolean }) {
  const Heading = headingLevel
  const href = `/productos/${product.slug}`
  const img = product.images[0]
  const specs = product.specs.slice(0, 2)

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-brand bg-surface ring-1 ring-line transition-shadow hover:shadow-xl hover:shadow-black/5">
      {/* La imagen es un atajo al mismo destino que el título: fuera del orden de tabulación. */}
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block overflow-hidden">
        {img ? (
          <div className="relative aspect-[4/3] bg-paper">
            <Image
              src={img.src}
              alt=""
              fill
              priority={priority}
              sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <ProductVisual product={product} className="aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.03]" />
        )}
        {product.badge && (
          <span className="absolute right-3 top-3 rounded-sm bg-signal px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-signal-ink">{product.badge}</span>
        )}
        {product.stockStatus === "out_of_stock" && (
          <span className="absolute left-3 top-3 rounded-sm bg-ink/85 px-2 py-1 text-[11px] font-bold uppercase text-on-ink">{stockLabels.out_of_stock}</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4 md:p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-muted">{[product.brand?.name, product.productType].filter(Boolean).join(" · ")}</p>
        <Heading className="mt-1 font-display text-xl font-bold leading-tight md:text-2xl">
          <Link href={href} className="hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4">
            {product.name}
          </Link>
        </Heading>
        {product.summary && <p className="mt-2 line-clamp-2 text-sm text-muted">{product.summary}</p>}
        {specs.length > 0 && (
          <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-brand bg-line text-sm">
            {specs.map((s) => (
              <div key={s.label} className="bg-paper px-3 py-2">
                <dt className="truncate text-[11px] uppercase text-muted">{s.label}</dt>
                <dd className="truncate font-semibold">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-4">
          <Price product={product} size="sm" />
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          {compare ? <CompareToggle slug={product.slug} name={product.name} /> : <span />}
          <Link href={href} className="flex min-h-10 items-center gap-1 text-sm font-semibold">
            Ver detalle<span className="sr-only"> de {product.name}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}
