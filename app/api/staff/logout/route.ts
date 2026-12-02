import { clearSession } from "@/lib/auth"
import { json } from "@/lib/api"

export async function POST() {
  await clearSession("staff")
  return json({ ok: true })
}
