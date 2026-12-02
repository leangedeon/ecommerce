// Verifica que las tablas ecommerce_ existan en la base configurada en .env.local.
import { createClient } from "@supabase/supabase-js"

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const tables = ["stores", "users", "password_resets", "categories", "brands", "products", "faqs", "posts", "inquiries", "orders", "order_items", "favorites", "events"]
let ok = true
for (const t of tables) {
  const { error, count } = await sb.from(`ecommerce_${t}`).select("*", { count: "exact" }).limit(1)
  console.log(`${error ? "✗" : "✓"} ecommerce_${t}${error ? `  → ${error.message || error.code}` : `  (${count} filas)`}`)
  if (error) ok = false
}
if (!ok) {
  console.log("\nFaltan tablas: corré supabase/schema.sql en el SQL Editor de Supabase.")
  process.exit(1)
}
