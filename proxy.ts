import { NextResponse, type NextRequest } from "next/server"
import { isPlatformHost, normalizeHost } from "@/lib/hosts"

/**
 * Multi-cliente por dominio.
 *
 *  - Host de la plataforma (PLATFORM_HOSTS): landing (/), registro, cuenta del
 *    dueño y /superadmin.
 *  - Cualquier otro host es una tienda: /productos en reyma.com.ar se reescribe
 *    internamente a /reyma.com.ar/productos, que resuelve app/(store)/[host]/…
 *    Así cada tienda se cachea y genera por separado.
 *
 * /api no se reescribe: los route handlers leen el host del request.
 */
/** Páginas públicas de la plataforma: landing, alta, cuenta del dueño. */
const PLATFORM_PAGES = new Set(["/", "/registro", "/ingresar", "/cuenta", "/tienda-pausada", "/robots.txt", "/sitemap.xml"])

export function proxy(request: NextRequest) {
  const host = normalizeHost(request.headers.get("x-forwarded-host") ?? request.headers.get("host"))
  const { pathname, search } = request.nextUrl

  if (isPlatformHost(host)) {
    if (pathname === "/favicon.ico") return NextResponse.redirect(new URL("/icon.svg", request.url))
    if (pathname.startsWith("/superadmin") || PLATFORM_PAGES.has(pathname)) return NextResponse.next()
    return NextResponse.rewrite(new URL("/_not-found", request.url))
  }

  // www.dominio → dominio (una sola URL canónica por tienda).
  if (host.startsWith("www.")) {
    const url = request.nextUrl.clone()
    url.host = host.slice(4)
    url.port = ""
    return NextResponse.redirect(url, 308)
  }

  // Las rutas de la plataforma no existen en los dominios de las tiendas.
  if (pathname.startsWith("/superadmin")) return NextResponse.rewrite(new URL("/_not-found", request.url))

  // Los navegadores piden /favicon.ico aunque el HTML declare otro ícono.
  const path = pathname === "/favicon.ico" ? "/brand-icon" : pathname
  return NextResponse.rewrite(new URL(`/${encodeURIComponent(host)}${path}${search}`, request.url))
}

export const config = {
  // Todo menos assets de Next, /api, archivos con extensión de /public y el
  // service worker de OneSignal (tiene que servirse en la raíz de cada dominio).
  matcher: ["/((?!_next/|api/|OneSignalSDKWorker\\.js$|.*\\.(?:png|jpg|jpeg|webp|avif|gif|svg|woff2?)$).*)"],
}
