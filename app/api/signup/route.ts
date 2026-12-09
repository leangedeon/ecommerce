import { currentHost, setSession } from "@/lib/auth"
import { isPlatformHost } from "@/lib/hosts"
import { db, T } from "@/lib/db"
import { createUser, toSession } from "@/lib/users"
import { passwordProblem } from "@/lib/password"
import { canPayOnline, planById } from "@/lib/plans"
import { defaultContact, defaultContent } from "@/lib/defaults"
import { cleanSlug, slugProblem } from "@/lib/signup"
import { ownedStoreByEmail } from "@/lib/owners"
import { startSubscription } from "@/lib/billing"
import { sendPlatformMail, platformMailLayout, escapeHtml } from "@/lib/mailer"
import { platform, platformUrl } from "@/lib/platform"
import { storeUrl } from "@/lib/hosts"
import { fail, json, rateLimit, readJson, sameOrigin, str } from "@/lib/api"

/**
 * Alta autogestionada: crea la tienda (en borrador y con el pago pendiente), el
 * usuario dueño, inicia sesión en /cuenta y devuelve el link de Mercado Pago
 * para suscribirse al plan elegido. La tienda no se publica hasta que el pago
 * se autoriza.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req) || !isPlatformHost(await currentHost())) return fail("No disponible", 404)
  if (!rateLimit(req, "signup", 5, 60 * 60_000)) return fail("Demasiados intentos. Probá más tarde.", 429)
  const b = await readJson(req)
  const storeName = str(b?.storeName, 80)
  const slug = cleanSlug(str(b?.slug, 60) || storeName)
  const name = str(b?.name, 120)
  const email = str(b?.email, 160).toLowerCase()
  const password = typeof b?.password === "string" ? b.password : ""
  const whatsapp = str(b?.whatsapp, 30).replace(/\D/g, "")
  const plan = planById(str(b?.plan, 20))

  if (!storeName) return fail("Contanos cómo se llama tu tienda.")
  if (!name) return fail("Completá tu nombre.")
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("Revisá el email.")
  if (!plan || !canPayOnline(plan)) return fail("Elegí un plan.")
  if (b?.terms !== true && b?.terms !== "on") return fail("Tenés que aceptar los términos.")
  const pw = passwordProblem(password)
  if (pw) return fail(pw)
  const sp = await slugProblem(slug)
  if (sp) return fail(`Dirección de la tienda: ${sp}`)
  if (await ownedStoreByEmail(email)) return fail("Ya tenés una tienda con ese email. Ingresá a tu cuenta.", 409)

  const wa = whatsapp ? (whatsapp.startsWith("54") ? whatsapp : `549${whatsapp.replace(/^0/, "").replace(/^15/, "")}`) : ""
  const { data: store, error } = await db()
    .from(T.stores)
    .insert({
      name: storeName,
      slug,
      legal_name: storeName,
      status: "draft",
      plan: plan.id,
      modules: plan.modules,
      billing_status: "pending",
      content: { ...defaultContent, hero: { ...defaultContent.hero, title: storeName } },
      contact: { ...defaultContact, email, ...(wa ? { whatsapp: wa, whatsappDisplay: `+${wa}` } : {}) },
      mail: { fromName: storeName, notifyTo: email },
      notes: `Alta autogestionada desde ${platform.name} (${new Date().toISOString().slice(0, 10)}).`,
    })
    .select("*")
    .single()
  if (error) {
    if (error.code === "23505") return fail("Esa dirección ya está tomada. Probá con otra.", 409)
    console.error("[signup]", error)
    return fail("No pudimos crear la tienda. Probá de nuevo.", 500)
  }

  let user
  try {
    user = await createUser({ storeId: store.id, role: "store_admin", email, password, name, phone: wa })
  } catch (e) {
    await db().from(T.stores).delete().eq("id", store.id)
    return fail((e as Error).message || "No pudimos crear tu usuario.", 400)
  }
  await db().from(T.stores).update({ owner_user_id: user.id }).eq("id", store.id)
  await setSession({ ...toSession(user, "owner"), kind: "owner" })

  sendPlatformMail({
    to: email,
    subject: `Bienvenido a ${platform.name}`,
    html: platformMailLayout({
      title: `¡Hola ${escapeHtml(name.split(" ")[0])}!`,
      body: `<p>Creaste <strong>${escapeHtml(storeName)}</strong>. Su dirección es <strong>${storeUrl(store).replace(/^https?:\/\//, "")}</strong>.</p><p>En cuanto Mercado Pago confirme el pago del plan ${plan.name}, la tienda se publica y podés empezar a cargar productos.</p>`,
      cta: { label: "Ir a mi cuenta", href: `${platformUrl()}/cuenta` },
    }),
  }).catch((e) => console.error("[signup] mail", e))

  try {
    const url = await startSubscription(store.id, plan.id, email)
    return json({ ok: true, url })
  } catch (e) {
    console.error("[signup] mercadopago", (e as Error).message)
    // La cuenta ya existe: desde /cuenta puede reintentar el pago.
    return json({ ok: true, url: "/cuenta?pago=error" })
  }
}
