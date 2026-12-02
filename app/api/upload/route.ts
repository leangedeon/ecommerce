import { currentHost, currentStore, getSession } from "@/lib/auth"
import { isPlatformHost } from "@/lib/hosts"
import { uploadImage, type UploadPreset } from "@/lib/r2"
import { fail, json, sameOrigin } from "@/lib/api"

const MAX = 10 * 1024 * 1024
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/avif", "image/svg+xml"]
const PRESETS: UploadPreset[] = ["product", "logo", "icon", "banner"]

/** Subida de imágenes desde el panel de la tienda o desde el superadmin. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Origen no permitido", 403)
  const form = await req.formData().catch(() => null)
  if (!form) return fail("Datos inválidos")

  let storeId: string | null = null
  if (isPlatformHost(await currentHost())) {
    const s = await getSession("platform")
    if (s?.role === "superadmin") storeId = String(form.get("storeId") ?? "") || null
  } else {
    const [store, s] = await Promise.all([currentStore(), getSession("staff")])
    if (store && s && s.storeId === store.id) storeId = store.id
  }
  if (!storeId || !/^[0-9a-f-]{36}$/.test(storeId)) return fail("No autorizado", 401)

  const file = form.get("file")
  if (!(file instanceof File)) return fail("Falta el archivo")
  if (!TYPES.includes(file.type)) return fail("Formato no soportado (usá JPG, PNG, WebP o SVG)")
  if (file.size > MAX) return fail("La imagen pesa más de 10 MB")
  const preset = PRESETS.includes(form.get("preset") as UploadPreset) ? (form.get("preset") as UploadPreset) : "product"
  // SVG solo para logos (puede contener scripts: no se acepta en fotos de producto).
  if (file.type === "image/svg+xml" && preset !== "logo") return fail("SVG solo se acepta para logos")

  try {
    const result = await uploadImage(storeId, Buffer.from(await file.arrayBuffer()), file.type, preset)
    return json(result)
  } catch (e) {
    console.error("[upload]", (e as Error).message)
    return fail("No se pudo subir la imagen", 500)
  }
}
