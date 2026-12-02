import { storeForRoute, notFoundResponse, type HostCtx } from "@/lib/route"
import { storeIcon } from "@/lib/og"

export async function GET(_: Request, ctx: HostCtx) {
  const store = await storeForRoute(ctx)
  return store ? storeIcon(store, 512) : notFoundResponse()
}
