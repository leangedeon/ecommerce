import { after } from "next/server"
import { currentStore, setSession } from "@/lib/auth"
import { createUser, toSession } from "@/lib/users"
import { passwordProblem } from "@/lib/password"
import { fail, json, rateLimit, readJson, sameOrigin, str } from "@/lib/api"
import { escapeHtml, mailLayout, sendStoreMail } from "@/lib/mailer"

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Origen no permitido", 403)
  const store = await currentStore()
  if (!store?.modules.accounts) return fail("No disponible", 404)
  if (!rateLimit(req, "register", 5, 10 * 60_000)) return fail("Demasiados intentos. Esperá unos minutos.", 429)
  const body = await readJson(req)
  const name = str(body?.name, 120)
  const email = str(body?.email, 160)
  const password = str(body?.password, 200)
  if (name.length < 2) return fail("Ingresá tu nombre.")
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("Ingresá un email válido.")
  const problem = passwordProblem(password)
  if (problem) return fail(problem)
  try {
    const user = await createUser({ storeId: store.id, role: "customer", email, password, name, phone: str(body?.phone, 40) })
    await setSession(toSession(user, "customer"))
    after(() =>
      sendStoreMail(store.id, {
        to: user.email,
        subject: `Bienvenido a ${store.name}`,
        html: mailLayout({
          storeName: store.name,
          color: store.branding.colors.primary,
          title: `¡Hola, ${escapeHtml(name.split(" ")[0])}!`,
          body: `<p>Tu cuenta ya está lista. Desde <a href="${store.url}/cuenta">Mi cuenta</a> ves tus favoritos y tus consultas.</p>`,
        }),
      }).catch((e) => console.error("[register] mail", e.message)),
    )
    return json({ ok: true })
  } catch (e) {
    return fail((e as Error).message.startsWith("Ya existe") ? (e as Error).message : "No pudimos crear la cuenta.", 409)
  }
}
