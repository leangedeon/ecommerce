import { currentStore } from "@/lib/auth"
import { getProducts } from "@/lib/catalog"
import { json } from "@/lib/api"

export async function GET(req: Request) {
  const store = await currentStore()
  if (!store) return json({ products: [] }, 404)
  const slugs = (new URL(req.url).searchParams.get("items") ?? "").split(",").slice(0, 3)
  const all = await getProducts(store.id)
  return json({ products: slugs.map((s) => all.find((p) => p.slug === s)).filter(Boolean) })
}
