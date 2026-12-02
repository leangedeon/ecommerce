import { platformUrl } from "@/lib/platform"

export function GET() {
  const base = platformUrl()
  return new Response(`User-agent: *\nAllow: /\nDisallow: /superadmin\nDisallow: /cuenta\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
