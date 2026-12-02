import { currentStore } from "@/lib/auth"
import { fail, json, rateLimit, readJson, sameOrigin, str } from "@/lib/api"
import { sendResetLink } from "@/lib/password-reset"

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Origen no permitido", 403)
  const store = await currentStore()
  if (!store) return fail("No disponible", 404)
  if (!rateLimit(req, "staff-forgot", 5, 10 * 60_000)) return fail("Demasiados intentos.", 429)
  await sendResetLink(store, str((await readJson(req))?.email, 160), ["store_admin"], "/admin/restablecer").catch((e) => console.error("[staff-forgot]", e.message))
  return json({ ok: true })
}
