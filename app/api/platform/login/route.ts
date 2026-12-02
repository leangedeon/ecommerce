import { currentHost, setSession } from "@/lib/auth"
import { isPlatformHost } from "@/lib/hosts"
import { authenticate, toSession } from "@/lib/users"
import { fail, json, rateLimit, readJson, sameOrigin, str } from "@/lib/api"

export async function POST(req: Request) {
  if (!sameOrigin(req) || !isPlatformHost(await currentHost())) return fail("No disponible", 404)
  if (!rateLimit(req, "platform-login", 5, 15 * 60_000)) return fail("Demasiados intentos. Esperá unos minutos.", 429)
  const body = await readJson(req)
  const user = await authenticate(null, str(body?.email, 160), str(body?.password, 200), ["superadmin"])
  if (!user) return fail("Email o contraseña incorrectos.", 401)
  await setSession(toSession(user, "platform"))
  return json({ ok: true })
}
