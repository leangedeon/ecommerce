import "server-only"
import nodemailer from "nodemailer"
import { db, T } from "@/lib/db"
import { decrypt } from "@/lib/crypto"
import { defaultMail, merge } from "@/lib/defaults"
import type { MailSettings } from "@/lib/types"
import { platform } from "@/lib/platform"

/**
 * Envío de correos con la cuenta de Gmail de cada tienda (NodeMailer + clave de
 * aplicación de Google). La cuenta se configura desde el superadmin; la clave
 * se guarda cifrada y solo se descifra acá.
 */

export class MailNotConfiguredError extends Error {
  constructor() {
    super("La tienda no tiene una cuenta de Gmail configurada")
    this.name = "MailNotConfiguredError"
  }
}

export async function getMailSettings(storeId: string): Promise<MailSettings & { storeName: string }> {
  const { data, error } = await db().from(T.stores).select("name, mail").eq("id", storeId).single()
  if (error) throw error
  return { ...merge(defaultMail, data.mail), storeName: data.name }
}

export async function sendStoreMail(
  storeId: string,
  msg: { to: string; subject: string; html: string; text?: string; replyTo?: string },
  override?: { gmailUser: string; appPassword: string; fromName?: string },
) {
  const settings = await getMailSettings(storeId)
  const user = override?.gmailUser ?? settings.gmailUser
  const pass = override?.appPassword ?? (settings.gmailAppPasswordEnc ? decrypt(settings.gmailAppPasswordEnc) : "")
  if (!user || !pass) throw new MailNotConfiguredError()

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass: pass.replace(/\s+/g, "") },
  })
  const fromName = override?.fromName ?? (settings.fromName || settings.storeName)
  return transporter.sendMail({ from: `"${fromName.replace(/"/g, "")}" <${user}>`, ...msg })
}

/** Destinatario de avisos internos (consultas, pedidos). */
export async function notifyAddress(storeId: string) {
  const s = await getMailSettings(storeId)
  return s.notifyTo || s.gmailUser
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

/** Plantilla simple con los colores de la tienda. */
export function mailLayout(opts: { storeName: string; color: string; title: string; body: string; footer?: string }) {
  return `<!doctype html><html><body style="margin:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:8px;overflow:hidden">
<tr><td style="background:${opts.color};height:6px"></td></tr>
<tr><td style="padding:28px 28px 8px;font-size:13px;color:#71717a;text-transform:uppercase;letter-spacing:.08em">${esc(opts.storeName)}</td></tr>
<tr><td style="padding:0 28px;font-size:22px;font-weight:bold">${esc(opts.title)}</td></tr>
<tr><td style="padding:16px 28px 28px;font-size:15px;line-height:1.55">${opts.body}</td></tr>
${opts.footer ? `<tr><td style="padding:16px 28px;border-top:1px solid #e4e4e7;font-size:12px;color:#71717a">${opts.footer}</td></tr>` : ""}
</table></td></tr></table></body></html>`
}

export const escapeHtml = esc

/* ---------------------- Mails de la plataforma ---------------------- */

/**
 * Mails de la plataforma a los dueños de tiendas (bienvenida, cobros). Salen de
 * PLATFORM_GMAIL_USER con PLATFORM_GMAIL_APP_PASSWORD; si no están cargadas,
 * no se manda nada (el flujo sigue igual).
 */
export async function sendPlatformMail(msg: { to: string; subject: string; html: string }) {
  const user = process.env.PLATFORM_GMAIL_USER
  const pass = process.env.PLATFORM_GMAIL_APP_PASSWORD
  if (!user || !pass) {
    console.log("[mail] sin PLATFORM_GMAIL_USER: no se envía", msg.subject)
    return null
  }
  const transporter = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass: pass.replace(/\s+/g, "") } })
  return transporter.sendMail({ from: `"${platform.name}" <${user}>`, ...msg })
}

export function platformMailLayout(opts: { title: string; body: string; cta?: { label: string; href: string } }) {
  const button = opts.cta
    ? `<p style="margin:24px 0 0"><a href="${opts.cta.href}" style="display:inline-block;background:#16140f;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:999px">${esc(opts.cta.label)}</a></p>`
    : ""
  return mailLayout({ storeName: platform.name, color: "#ff5b2e", title: opts.title, body: opts.body + button })
}
