import { after } from "next/server"
import { currentStore, getCustomer } from "@/lib/auth"
import { db, T } from "@/lib/db"
import { fail, json, rateLimit, readJson, sameOrigin, str } from "@/lib/api"
import { hasErrors, validateContact, type ContactData } from "@/lib/contact"
import { escapeHtml as e, mailLayout, notifyAddress, sendStoreMail } from "@/lib/mailer"

/** Formulario de contacto: guarda la consulta, avisa a la tienda y confirma al cliente por email. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Origen no permitido", 403)
  const store = await currentStore()
  if (!store) return fail("Tienda no encontrada", 404)
  if (!rateLimit(req, `contact:${store.id}`, 5, 10 * 60_000)) return fail("Demasiados envíos. Probá en unos minutos.", 429)

  const body = await readJson(req)
  if (!body) return fail("Datos inválidos")
  // Honeypot: los bots completan el campo oculto. Respondemos OK sin guardar.
  if (str(body.website)) return json({ ok: true })

  const data: ContactData = {
    reason: str(body.reason, 80),
    name: str(body.name, 120),
    company: str(body.company, 120),
    email: str(body.email, 160).toLowerCase(),
    phone: str(body.phone, 40),
    province: str(body.province, 60),
    product: str(body.product, 200),
    productId: str(body.productId, 40),
    message: str(body.message, 3000),
    consent: body.consent === true,
  }
  const errors = validateContact(data)
  if (hasErrors(errors)) return json({ errors }, 422)

  const customer = await getCustomer(store.id)
  const productId = /^[0-9a-f-]{36}$/.test(data.productId) ? data.productId : null
  const attribution = typeof body.attribution === "object" && body.attribution ? body.attribution : {}

  const { error } = await db().from(T.inquiries).insert({
    store_id: store.id,
    user_id: customer?.userId ?? null,
    product_id: productId,
    name: data.name,
    email: data.email,
    phone: data.phone,
    company: data.company,
    subject: [data.reason, data.product].filter(Boolean).join(" · "),
    message: data.message,
    source: productId ? "product" : "form",
    meta: { province: data.province, page: str(body.page, 200), attribution },
  })
  if (error) return fail("No pudimos guardar tu consulta. Probá de nuevo.", 500)

  // Los mails salen después de responder: el cliente no espera a Gmail.
  after(async () => {
    const color = store.branding.colors.primary
    const rows = [
      ["Motivo", data.reason],
      ["Nombre", data.name],
      ["Empresa", data.company],
      ["Email", data.email],
      ["Teléfono", data.phone],
      ["Provincia", data.province],
      ["Producto", data.product],
    ].filter(([, v]) => v)
    try {
      const to = await notifyAddress(store.id)
      if (to)
        await sendStoreMail(store.id, {
          to,
          replyTo: data.email,
          subject: `Nueva consulta web: ${data.reason}${data.product ? ` · ${data.product}` : ""}`,
          html: mailLayout({
            storeName: store.name,
            color,
            title: "Nueva consulta desde la web",
            body: `<table cellpadding="6" style="font-size:14px">${rows.map(([k, v]) => `<tr><td style="color:#71717a">${k}</td><td><b>${e(v)}</b></td></tr>`).join("")}</table><p style="white-space:pre-line;margin-top:16px">${e(data.message)}</p>`,
            footer: `Respondé este email para contestarle directo a ${e(data.name)}. También la ves en el panel: ${store.url}/admin/consultas`,
          }),
        })
      await sendStoreMail(store.id, {
        to: data.email,
        subject: `Recibimos tu consulta · ${store.name}`,
        html: mailLayout({
          storeName: store.name,
          color,
          title: `¡Gracias, ${e(data.name.split(" ")[0])}!`,
          body: `<p>Recibimos tu consulta y te vamos a responder a la brevedad.</p><p style="color:#71717a;white-space:pre-line">${e(data.message)}</p>${store.contact.whatsapp ? `<p><a href="https://wa.me/${store.contact.whatsapp}" style="color:#0e7a3e;font-weight:bold">¿Es urgente? Escribinos por WhatsApp</a></p>` : ""}`,
          footer: `${e(store.legalName)} · ${e(store.url)}`,
        }),
      })
    } catch (err) {
      console.error("[contact] mail", store.slug, (err as Error).message)
    }
  })

  return json({ ok: true })
}
