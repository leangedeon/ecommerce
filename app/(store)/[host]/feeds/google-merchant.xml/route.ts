import { storeForRoute, notFoundResponse, cdnCache, type HostCtx } from "@/lib/route"
import { getProducts } from "@/lib/catalog"
import { hasPrice } from "@/components/store/price"

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const avail = { in_stock: "in_stock", out_of_stock: "out_of_stock", preorder: "preorder", backorder: "backorder" }

/** Feed de Google Merchant Center (Shopping / Performance Max). Solo productos con precio e imagen. */
export async function GET(_: Request, ctx: HostCtx) {
  const store = await storeForRoute(ctx)
  if (!store) return notFoundResponse()
  const items = (await getProducts(store.id)).filter((p) => hasPrice(p) && p.images.length)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>
<title>${esc(store.name)}</title><link>${store.url}</link><description>${esc(store.seo.description)}</description>
${items
  .map(
    (p) => `<item><g:id>${esc(p.sku || p.slug)}</g:id><title>${esc(p.name)}</title><description>${esc(p.summary || p.name)}</description><link>${store.url}/productos/${p.slug}</link><g:image_link>${esc(p.images[0].src)}</g:image_link>${p.images
      .slice(1, 10)
      .map((i) => `<g:additional_image_link>${esc(i.src)}</g:additional_image_link>`)
      .join("")}<g:availability>${avail[p.stockStatus]}</g:availability><g:price>${p.price!.toFixed(2)} ${p.currency}</g:price><g:condition>${p.condition === "refurbished" ? "refurbished" : p.condition}</g:condition>${p.brand ? `<g:brand>${esc(p.brand.name)}</g:brand>` : "<g:identifier_exists>no</g:identifier_exists>"}${p.model ? `<g:mpn>${esc(p.model)}</g:mpn>` : ""}${p.category ? `<g:product_type>${esc(p.category.name)}</g:product_type>` : ""}</item>`,
  )
  .join("\n")}
</channel></rss>`
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", ...cdnCache } })
}
