import "server-only"
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto"

/** Cifrado simétrico (AES-256-GCM) para secretos guardados en la base, como la clave de Gmail. */
function key() {
  const raw = process.env.ENCRYPTION_KEY
  if (!raw) throw new Error("Falta ENCRYPTION_KEY")
  return createHash("sha256").update(raw).digest()
}

export function encrypt(plain: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", key(), iv)
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  return ["v1", iv.toString("base64"), cipher.getAuthTag().toString("base64"), enc.toString("base64")].join(":")
}

export function decrypt(payload: string): string {
  const [v, iv, tag, data] = payload.split(":")
  if (v !== "v1" || !iv || !tag || !data) throw new Error("Secreto con formato inválido")
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64"))
  decipher.setAuthTag(Buffer.from(tag, "base64"))
  return Buffer.concat([decipher.update(Buffer.from(data, "base64")), decipher.final()]).toString("utf8")
}

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex")
}

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url")
}
