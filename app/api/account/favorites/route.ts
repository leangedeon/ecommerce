import { currentStore, getCustomer } from "@/lib/auth"
import { db, T } from "@/lib/db"
import { fail, json, readJson, sameOrigin, str } from "@/lib/api"

const UUID = /^[0-9a-f-]{36}$/

export async function GET(req: Request) {
  const store = await currentStore()
  const s = store && (await getCustomer(store.id))
  const productId = new URL(req.url).searchParams.get("productId") ?? ""
  if (!s || !UUID.test(productId)) return json({ favorite: false })
  const { data } = await db().from(T.favorites).select("product_id").eq("user_id", s.userId).eq("product_id", productId).maybeSingle()
  return json({ favorite: !!data })
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Origen no permitido", 403)
  const store = await currentStore()
  if (!store) return fail("No disponible", 404)
  const s = await getCustomer(store.id)
  if (!s) return fail("Iniciá sesión", 401)
  const productId = str((await readJson(req))?.productId, 40)
  if (!UUID.test(productId)) return fail("Producto inválido")
  // El producto tiene que ser de esta tienda.
  const { data: p } = await db().from(T.products).select("id").eq("id", productId).eq("store_id", store.id).maybeSingle()
  if (!p) return fail("Producto inválido", 404)
  const { data: existing } = await db().from(T.favorites).select("product_id").eq("user_id", s.userId).eq("product_id", productId).maybeSingle()
  if (existing) await db().from(T.favorites).delete().eq("user_id", s.userId).eq("product_id", productId)
  else await db().from(T.favorites).insert({ user_id: s.userId, product_id: productId })
  return json({ favorite: !existing })
}
