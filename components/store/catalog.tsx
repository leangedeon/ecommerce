import Link from "next/link"
import type { Category, Product, Store } from "@/lib/types"
import { ProductCard } from "@/components/store/product-card"
import { CatalogShell } from "@/components/store/catalog-shell"
import { cn } from "@/lib/utils"
import { hasPrice } from "@/components/store/price"

/**
 * Catálogo filtrable. Las tarjetas se renderizan en el servidor (indexables, sin
 * saltos de layout) con sus datos de filtrado en atributos data-*; el filtro del
 * cliente solo las muestra/oculta y reordena, sin descargar el catálogo en JS.
 */
export function Catalog({
  store,
  products,
  categories,
  locked,
}: {
  store: Store
  products: Product[]
  categories: Category[]
  locked?: { kind: "category" | "brand"; id: string }
}) {
  const items = locked ? products.filter((p) => (locked.kind === "category" ? p.categoryId === locked.id || categories.find((c) => c.id === p.categoryId)?.parentId === locked.id : p.brandId === locked.id)) : products
  const brands = [...new Set(items.map((p) => p.brand?.name).filter(Boolean) as string[])].sort()
  const withPrices = items.some((p) => hasPrice(p))
  const topCats = categories.filter((c) => !c.parentId)
  const count = (id: string) => products.filter((p) => p.categoryId === id || categories.find((c) => c.id === p.categoryId)?.parentId === id).length

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-14">
      {locked?.kind !== "brand" && topCats.length > 1 && (
        <nav aria-label="Categorías" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:mb-8 md:flex-wrap md:px-0">
          <Chip href="/productos" active={!locked}>
            Todo <span className="opacity-60">{products.length}</span>
          </Chip>
          {topCats.map((c) => (
            <Chip key={c.id} href={`/${c.slug}`} active={locked?.id === c.id}>
              {c.name} <span className="opacity-60">{count(c.id)}</span>
            </Chip>
          ))}
        </nav>
      )}

      <CatalogShell brands={store.modules.brands && locked?.kind !== "brand" ? brands : []} total={items.length} withPrices={withPrices} quoteLabel={store.content.quoteLabel}>
        {items.map((p, i) => (
          <div
            key={p.id}
            data-catalog-item=""
            data-brand={p.brand?.name ?? ""}
            data-price={hasPrice(p) ? p.price! : ""}
            data-name={p.name.toLowerCase()}
            data-stock={p.stockStatus}
            data-index={i}
            data-text={[p.name, p.model, p.sku, p.brand?.name, p.productType, ...p.applications, ...p.specs.map((s) => s.value)].join(" ").toLowerCase()}
            className="flex [&>article]:flex-1"
          >
            <ProductCard product={p} compare={store.modules.compare} priority={i < 2} />
          </div>
        ))}
      </CatalogShell>
    </div>
  )
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors",
        active ? "bg-ink text-on-ink" : "bg-surface ring-1 ring-line hover:ring-text/30",
      )}
    >
      {children}
    </Link>
  )
}
