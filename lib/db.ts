import "server-only"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"

/**
 * Cliente de Supabase con la service_role. Solo se usa del lado del servidor:
 * las tablas ecommerce_ tienen RLS activado sin políticas, así que la clave
 * anon no puede leerlas.
 */
let client: SupabaseClient | null = null

export function db(): SupabaseClient {
  if (client) return client
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY")
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  return client
}

export const T = {
  stores: "ecommerce_stores",
  users: "ecommerce_users",
  resets: "ecommerce_password_resets",
  categories: "ecommerce_categories",
  brands: "ecommerce_brands",
  products: "ecommerce_products",
  faqs: "ecommerce_faqs",
  posts: "ecommerce_posts",
  inquiries: "ecommerce_inquiries",
  orders: "ecommerce_orders",
  orderItems: "ecommerce_order_items",
  favorites: "ecommerce_favorites",
  events: "ecommerce_events",
  pageViews: "ecommerce_page_views",
} as const
