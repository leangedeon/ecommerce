import "server-only"
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import sharp from "sharp"
import { randomUUID } from "crypto"

/**
 * Imágenes en Cloudflare R2 (mismo bucket que pictavoz, bajo R2_KEY_PREFIX).
 * Antes de subir se redimensionan y convierten a WebP: es lo que más pesa en
 * el LCP mobile. next/image después sirve AVIF/WebP al tamaño exacto.
 */

function config() {
  const accountId = process.env.R2_ACCOUNT_ID
  const accessKeyId = process.env.R2_ACCESS_KEY_ID
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY
  const bucket = process.env.R2_BUCKET_NAME
  const publicUrl = process.env.R2_PUBLIC_URL
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) throw new Error("Faltan variables R2_*")
  let endpoint = (process.env.R2_ENDPOINT?.trim() || `https://${accountId}.r2.cloudflarestorage.com`).replace(/\/$/, "")
  if (endpoint.endsWith(`/${bucket}`)) endpoint = endpoint.slice(0, -(bucket.length + 1))
  return { bucket, publicUrl: publicUrl.replace(/\/$/, ""), endpoint, accessKeyId, secretAccessKey }
}

let client: S3Client | null = null
function s3() {
  if (client) return client
  const c = config()
  client = new S3Client({ region: "auto", endpoint: c.endpoint, credentials: { accessKeyId: c.accessKeyId, secretAccessKey: c.secretAccessKey } })
  return client
}

const presets = {
  product: { max: 1600, quality: 80 },
  logo: { max: 800, quality: 90 },
  icon: { max: 512, quality: 90 },
  banner: { max: 2000, quality: 78 },
} as const
export type UploadPreset = keyof typeof presets

export async function uploadImage(storeId: string, file: Buffer, mime: string, preset: UploadPreset) {
  const c = config()
  const prefix = process.env.R2_KEY_PREFIX || "ecommerce"
  const isSvg = mime === "image/svg+xml"
  let body: Buffer = file
  let contentType = mime
  let ext = "svg"
  let width: number | undefined
  let height: number | undefined

  if (!isSvg) {
    const { max, quality } = presets[preset]
    const img = sharp(file, { failOn: "none" }).rotate().resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
    // Logos e íconos conservan transparencia sin pérdida perceptible.
    const out = await img.webp({ quality, alphaQuality: 100, effort: 5 }).toBuffer({ resolveWithObject: true })
    body = out.data
    width = out.info.width
    height = out.info.height
    contentType = "image/webp"
    ext = "webp"
  }

  const key = `${prefix}/${storeId}/${preset}/${randomUUID()}.${ext}`
  await s3().send(
    new PutObjectCommand({ Bucket: c.bucket, Key: key, Body: body, ContentType: contentType, CacheControl: "public, max-age=31536000, immutable" }),
  )
  return { url: `${c.publicUrl}/${key}`, width, height }
}

export async function deleteImage(url: string) {
  const c = config()
  if (!url.startsWith(`${c.publicUrl}/`)) return
  await s3().send(new DeleteObjectCommand({ Bucket: c.bucket, Key: url.slice(c.publicUrl.length + 1) }))
}
