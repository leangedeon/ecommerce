// Uso: npm run create-superadmin -- email@dominio.com "clave-segura" "Nombre"
import { createClient } from "@supabase/supabase-js"
import bcrypt from "bcryptjs"

const [email, password, name = "Superadmin"] = process.argv.slice(2)
if (!email || !password || password.length < 8) {
  console.error('Uso: npm run create-superadmin -- email "clave (mín. 8)" "Nombre"')
  process.exit(1)
}
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const password_hash = await bcrypt.hash(password, 12)
const { data: existing } = await sb.from("ecommerce_users").select("id").is("store_id", null).ilike("email", email).maybeSingle()
const { error } = existing
  ? await sb.from("ecommerce_users").update({ password_hash, name, active: true }).eq("id", existing.id)
  : await sb.from("ecommerce_users").insert({ email: email.toLowerCase(), password_hash, name, role: "superadmin", store_id: null })
if (error) {
  console.error(error.message)
  process.exit(1)
}
console.log(existing ? `Superadmin actualizado: ${email}` : `Superadmin creado: ${email}`)
