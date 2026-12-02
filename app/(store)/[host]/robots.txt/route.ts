import { storeForRoute, notFoundResponse, cdnCache, type HostCtx } from "@/lib/route"

export async function GET(_: Request, ctx: HostCtx) {
  const store = await storeForRoute(ctx)
  if (!store) return notFoundResponse()
  const indexable = store.status === "active" && !store.seo.noindex
  const body = indexable
    ? [
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin",
        "Disallow: /cuenta",
        "Disallow: /comparar",
        "Disallow: /api/",
        "",
        // Buscadores con IA: se les permite leer el catálogo (citan y mandan tráfico).
        ...["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Claude-SearchBot", "Google-Extended"].flatMap((b) => [`User-agent: ${b}`, "Allow: /", "Disallow: /admin", "Disallow: /cuenta", ""]),
        `Sitemap: ${store.url}/sitemap.xml`,
        `Host: ${new URL(store.url).host}`,
      ].join("\n")
    : "User-agent: *\nDisallow: /\n"
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", ...cdnCache } })
}
