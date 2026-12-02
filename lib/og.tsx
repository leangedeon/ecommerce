import { ImageResponse } from "next/og"
import type { Store } from "@/lib/types"
import { readableOn } from "@/lib/theme"

/** Ícono cuadrado: el favicon cargado o la inicial sobre el color de marca. */
export function storeIcon(store: Store, size: number) {
  const { colors, faviconUrl } = store.branding
  return new ImageResponse(
    faviconUrl ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={faviconUrl} width={size} height={size} style={{ objectFit: "contain" }} alt="" />
    ) : (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: colors.primary, color: readableOn(colors.primary), fontSize: size * 0.62, fontWeight: 800, borderRadius: size * 0.18 }}>
        {store.name.trim()[0]?.toUpperCase()}
      </div>
    ),
    { width: size, height: size, headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" } },
  )
}

/** Imagen para compartir (1200×630) con los colores y el logo de la tienda. */
export function storeOg(store: Store, { title, kicker, image }: { title: string; kicker?: string; image?: string }) {
  const { colors, logoDarkUrl, logoUrl } = store.branding
  const onDark = readableOn(colors.dark)
  const logo = logoDarkUrl || logoUrl
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: colors.dark, color: onDark, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} height={56} style={{ objectFit: "contain", maxWidth: 320 }} alt="" />
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 56, height: 56, background: colors.primary, color: readableOn(colors.primary), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 800, borderRadius: 8 }}>
                  {store.name[0]}
                </div>
                <div style={{ fontSize: 36, fontWeight: 800 }}>{store.name}</div>
              </div>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {kicker && <div style={{ fontSize: 28, color: colors.primary, fontWeight: 700, textTransform: "uppercase", letterSpacing: 3 }}>{kicker}</div>}
            <div style={{ fontSize: title.length > 50 ? 56 : 72, fontWeight: 800, lineHeight: 1.02, marginTop: 12, maxWidth: image ? 620 : 1000 }}>{title}</div>
          </div>
          <div style={{ display: "flex", fontSize: 24, opacity: 0.6 }}>{new URL(store.url).host}</div>
        </div>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} width={460} height={630} style={{ objectFit: "cover" }} alt="" />
        )}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 12, background: colors.primary, display: "flex" }} />
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
  )
}
