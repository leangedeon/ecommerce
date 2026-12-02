import { NextResponse } from "next/server"
import { currentStore, setSession } from "@/lib/auth"
import { verifyOwnerHandoff } from "@/lib/session"
import { db, T } from "@/lib/db"
import { toSession, type UserRow } from "@/lib/users"

/** El dueño llega desde /cuenta (plataforma) con un token de 60 s y entra al panel. */
export async function GET(req: Request) {
  const url = new URL(req.url)
  const store = await currentStore()
  const claim = await verifyOwnerHandoff(url.searchParams.get("token") ?? "")
  if (!store || !claim || claim.storeId !== store.id) return new NextResponse("Enlace inválido o vencido", { status: 403 })
  const { data } = await db().from(T.users).select("*").eq("id", claim.userId).eq("store_id", store.id).eq("role", "store_admin").eq("active", true).maybeSingle()
  if (!data) return new NextResponse("Usuario no habilitado", { status: 403 })
  await setSession(toSession(data as UserRow, "staff"))
  const to = url.searchParams.get("to") ?? "/admin"
  return NextResponse.redirect(new URL(to.startsWith("/admin") ? to : "/admin", store.url))
}
