import { storeForRoute, notFoundResponse, cdnCache, type HostCtx } from "@/lib/route"
import { getCategories, getPosts, getProducts } from "@/lib/catalog"
import { formatPrice } from "@/lib/utils"

/** llms.txt: resumen del sitio para buscadores con IA (ChatGPT, Perplexity, Claude, Gemini). */
export async function GET(_: Request, ctx: HostCtx) {
  const store = await storeForRoute(ctx)
  if (!store) return notFoundResponse()
  const [products, categories, posts] = await Promise.all([getProducts(store.id), getCategories(store.id), getPosts(store.id)])
  const c = store.contact
  const lines = [
    `# ${store.name}`,
    "",
    `> ${store.seo.description}`,
    "",
    [c.street && `Dirección: ${c.street}, ${c.city}.`, c.phoneDisplay && `Teléfono: ${c.phoneDisplay}.`, c.whatsappDisplay && `WhatsApp: ${c.whatsappDisplay}.`, c.email && `Email: ${c.email}.`, c.hours && `Horario: ${c.hours}.`].filter(Boolean).join(" "),
    "",
    "## Categorías",
    ...categories.map((cat) => `- [${cat.name}](${store.url}/${cat.slug}): ${cat.description}`),
    "",
    "## Productos",
    ...products.map((p) => `- [${p.name}](${store.url}/productos/${p.slug})${p.brand ? ` · ${p.brand.name}` : ""}${p.showPrice && p.price ? ` · ${formatPrice(p.price, p.currency)} ${p.priceNote}` : ""}: ${p.summary}`),
    ...(store.modules.guides && posts.length ? ["", "## Guías", ...posts.map((p) => `- [${p.title}](${store.url}/guias/${p.slug}): ${p.answer || p.excerpt}`)] : []),
    "",
    "## Contacto",
    `- [Formulario de contacto](${store.url}/contacto)`,
  ]
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", ...cdnCache } })
}
