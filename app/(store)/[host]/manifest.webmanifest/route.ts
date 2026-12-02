import { storeForRoute, notFoundResponse, cdnCache, type HostCtx } from "@/lib/route"

export async function GET(_: Request, ctx: HostCtx) {
  const store = await storeForRoute(ctx)
  if (!store) return notFoundResponse()
  return Response.json(
    {
      name: store.name,
      short_name: store.name.slice(0, 12),
      description: store.seo.description,
      start_url: "/",
      display: "standalone",
      background_color: store.branding.colors.paper,
      theme_color: store.branding.colors.dark,
      lang: store.seo.locale.replace("_", "-"),
      icons: [
        { src: "/brand-icon", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "/brand-apple-icon", sizes: "180x180", type: "image/png" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json", ...cdnCache } },
  )
}
