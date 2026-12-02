import "server-only"
import bcrypt from "bcryptjs"

export const hashPassword = (plain: string) => bcrypt.hash(plain, 12)
export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash)

export function passwordProblem(p: string): string | null {
  if (p.length < 8) return "La contraseña tiene que tener al menos 8 caracteres."
  if (p.length > 200) return "La contraseña es demasiado larga."
  return null
}
