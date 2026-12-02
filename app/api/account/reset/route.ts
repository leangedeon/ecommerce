import { currentStore, setSession } from "@/lib/auth"
import { consumeResetToken, setPassword, toSession } from "@/lib/users"
import { passwordProblem } from "@/lib/password"
import { fail, json, rateLimit, readJson, sameOrigin, str } from "@/lib/api"

/** Sirve para compradores y para el admin de la tienda: inicia la sesión que corresponda al rol. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Origen no permitido", 403)
  const store = await currentStore()
  if (!store) return fail("No disponible", 404)
  if (!rateLimit(req, "reset", 10, 10 * 60_000)) return fail("Demasiados intentos.", 429)
  const body = await readJson(req)
  const password = str(body?.password, 200)
  const problem = passwordProblem(password)
  if (problem) return fail(problem)
  const user = await consumeResetToken(str(body?.token, 200))
  if (!user || user.store_id !== store.id) return fail("El enlace venció o ya se usó. Pedí uno nuevo.", 400)
  await setPassword(user.id, password)
  await setSession(toSession(user, user.role === "customer" ? "customer" : "staff"))
  return json({ ok: true, role: user.role })
}
