/** Formulario de contacto: tipos y validación compartidos entre navegador y servidor. */

export const PROVINCES = [
  "CABA", "Buenos Aires", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa",
  "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe",
  "Santiago del Estero", "Tierra del Fuego", "Tucumán", "Otro país",
] as const

export type ContactData = {
  reason: string
  name: string
  company: string
  email: string
  phone: string
  province: string
  product: string
  productId: string
  message: string
  consent: boolean
}

export type ContactErrors = Partial<Record<keyof ContactData | "form", string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateContact(d: ContactData): ContactErrors {
  const e: ContactErrors = {}
  if (d.name.trim().length < 2) e.name = "Ingresá tu nombre."
  if (!EMAIL.test(d.email.trim())) e.email = "Ingresá un email válido."
  if (d.phone.replace(/\D/g, "").length < 8) e.phone = "Ingresá un teléfono con código de área."
  if (d.message.trim().length < 5) e.message = "Contanos brevemente qué necesitás."
  if (d.message.length > 3000) e.message = "El mensaje es demasiado largo."
  if (!d.consent) e.consent = "Necesitamos tu autorización para responderte."
  return e
}

export const hasErrors = (e: ContactErrors) => Object.keys(e).length > 0
