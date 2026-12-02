import "server-only"
import { createResetToken, findUser } from "@/lib/users"
import { mailLayout, sendStoreMail } from "@/lib/mailer"
import type { Store, UserRole } from "@/lib/types"

/** Manda el enlace para elegir una nueva clave, con la cuenta de Gmail de la tienda. */
export async function sendResetLink(store: Store, email: string, roles: UserRole[], path: string) {
  const user = await findUser(store.id, email)
  if (!user || !user.active || !roles.includes(user.role)) return
  const token = await createResetToken(user.id)
  const link = `${store.url}${path}?token=${encodeURIComponent(token)}`
  await sendStoreMail(store.id, {
    to: user.email,
    subject: `Restablecer tu contraseña · ${store.name}`,
    html: mailLayout({
      storeName: store.name,
      color: store.branding.colors.primary,
      title: "Restablecer contraseña",
      body: `<p>Recibimos un pedido para cambiar tu contraseña. El enlace vence en 1 hora.</p><p><a href="${link}" style="display:inline-block;background:#18181b;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold">Elegir nueva contraseña</a></p><p style="color:#71717a;font-size:13px">Si no fuiste vos, ignorá este email.</p>`,
    }),
  })
}
