/**
 * Identidad de la plataforma (la marca que vende las tiendas). Es lo que se ve
 * en la landing, el registro, la cuenta del dueño y los mails de cobro.
 * Cambiar el nombre acá lo cambia en todos lados.
 */
export const platform = {
  name: "MultiTiendas",
  tagline: "Tiendas online para negocios argentinos",
  /** WhatsApp comercial (solo dígitos, con 549…). Vacío = no se muestra. */
  whatsapp: process.env.NEXT_PUBLIC_PLATFORM_WHATSAPP ?? "",
  email: process.env.NEXT_PUBLIC_PLATFORM_EMAIL ?? "",
}

/** URL pública de la plataforma (landing, registro, /cuenta). Sin barra final. */
export function platformUrl(): string {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "")
}
