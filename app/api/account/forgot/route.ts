import { currentStore } from "@/lib/auth"
import { fail, json, rateLimit, readJson, sameOrigin, str } from "@/lib/api"
import { sendResetLink } from "@/lib/password-reset"

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Origen no permitido", 403)
  const store = await currentStore()
  if (!store) return fail("No disponible", 404)
  if (!rateLimit(req, "forgot", 5, 10 * 60_000)) return fail("Demasiados intentos. Esperá unos minutos.", 429)
  const body = await readJson(req)
  // Siempre respondemos OK: no revelamos si el email tiene cuenta.
  await sendResetLink(store, str(body?.email, 160), ["customer"], "/cuenta/restablecer").catch((e) => console.error("[forgot]", e.message))
  return json({ ok: true })
}
