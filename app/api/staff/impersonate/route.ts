import { NextResponse } from "next/server"
import { currentStore, setSession } from "@/lib/auth"
import { verifyImpersonation } from "@/lib/session"

/**
 * El superadmin entra al panel de una tienda (que vive en otro dominio) con un
 * token firmado de 60 segundos generado desde /superadmin.
 */
export async function GET(req: Request) {
  const url = new URL(req.url)
  const store = await currentStore()
  const claim = await verifyImpersonation(url.searchParams.get("token") ?? "")
  if (!store || !claim || claim.storeId !== store.id) return new NextResponse("Enlace inválido o vencido", { status: 403 })
  await setSession({ userId: claim.userId, email: claim.email, name: "Superadmin", role: "superadmin", storeId: store.id, kind: "staff" })
  return NextResponse.redirect(new URL("/admin", store.url))
}
