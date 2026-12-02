import { clearSession } from "@/lib/auth"
import { json, sameOrigin, fail } from "@/lib/api"

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Origen no permitido", 403)
  await clearSession("owner")
  return json({ ok: true })
}
