import { currentHost } from "@/lib/auth"
import { isPlatformHost } from "@/lib/hosts"
import { cleanSlug, slugProblem } from "@/lib/signup"
import { fail, json, rateLimit } from "@/lib/api"

/** Disponibilidad del subdominio mientras la persona escribe el nombre de su tienda. */
export async function GET(req: Request) {
  if (!isPlatformHost(await currentHost())) return fail("No disponible", 404)
  if (!rateLimit(req, "slug-check", 60)) return fail("Demasiadas consultas", 429)
  const slug = cleanSlug(new URL(req.url).searchParams.get("s") ?? "")
  const problem = slug ? await slugProblem(slug) : "Escribí el nombre de tu tienda."
  return json({ slug, available: !problem, problem })
}
