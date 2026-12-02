import { storeForRoute, notFoundResponse, type HostCtx } from "@/lib/route"
import { storeOg } from "@/lib/og"

export async function GET(_: Request, ctx: HostCtx) {
  const store = await storeForRoute(ctx)
  if (!store) return notFoundResponse()
  const h = store.content.hero
  return storeOg(store, { title: [h.title, h.highlight].filter(Boolean).join(" ") || store.name, kicker: h.eyebrow || undefined, image: h.imageUrl || undefined })
}
