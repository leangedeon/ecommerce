import { NextResponse } from "next/server"
import { currentHost, getSession } from "@/lib/auth"
import { isPlatformHost, storeUrl } from "@/lib/hosts"
import { ownerStore } from "@/lib/owners"
import { signOwnerHandoff } from "@/lib/session"

/** Desde /cuenta al panel de la tienda (otro dominio) sin volver a escribir la clave. */
export async function GET(req: Request) {
  const url = new URL(req.url)
  if (!isPlatformHost(await currentHost())) return new NextResponse("No disponible", { status: 404 })
  const s = await getSession("owner")
  if (!s?.storeId) return NextResponse.redirect(new URL("/ingresar", url))
  const store = await ownerStore(s.userId, s.storeId)
  if (!store) return NextResponse.redirect(new URL("/ingresar", url))
  const token = await signOwnerHandoff(s.userId, store.id)
  const to = url.searchParams.get("a") === "tienda" ? "/admin/mi-tienda" : "/admin"
  return NextResponse.redirect(`${storeUrl(store)}/api/staff/handoff?token=${encodeURIComponent(token)}&to=${encodeURIComponent(to)}`)
}
