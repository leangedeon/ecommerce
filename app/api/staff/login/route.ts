import { currentStore, setSession } from "@/lib/auth"
import { authenticate, toSession } from "@/lib/users"
import { fail, json, rateLimit, readJson, sameOrigin, str } from "@/lib/api"

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Origen no permitido", 403)
  const store = await currentStore()
  if (!store) return fail("No disponible", 404)
  if (!rateLimit(req, "staff-login", 8, 10 * 60_000)) return fail("Demasiados intentos. Esperá unos minutos.", 429)
  const body = await readJson(req)
  const user = await authenticate(store.id, str(body?.email, 160), str(body?.password, 200), ["store_admin"])
  if (!user) return fail("Email o contraseña incorrectos.", 401)
  await setSession(toSession(user, "staff"))
  return json({ ok: true })
}
