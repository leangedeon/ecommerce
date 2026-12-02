// Fotos reales (Pexels, licencia libre de uso comercial) para las tiendas demo.
// Uso: node --env-file=.env.local scripts/demo-photos.mjs [--sheet DIR] [--hero-only SLUG]
//   --sheet solo arma una hoja de contacto · --hero-only reemplaza solo la portada de esa tienda
import { createClient } from "@supabase/supabase-js"
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import sharp from "sharp"
import { randomUUID } from "node:crypto"
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

// slug del producto → id de foto en Pexels. "_hero" y "_about" van al contenido de la home.
export const photos = {
  lumbre: {
    _hero: 7214171, _about: 1841143,
    "sofa-tres-cuerpos-paloma": [1776574, 5490369], "sillon-bruma-boucle": 34652531, "mesa-ratona-canto": 10099278, "puff-nido": 2079249,
    "mesa-de-comedor-ombu-8-personas": [8113036, 3935311], "silla-junco": 8583865, "aparador-delta": 11295813,
    "respaldo-alba-para-cama-2-plazas": 7535044, "mesa-de-luz-lenga": 707581, "lampara-de-pie-farol": 5998240,
    "colgante-mimbre-grande": 14957875, "juego-de-4-tazas-de-gres": 6394595, "vela-de-soja-higuera": 7704461, "espejo-redondo-sol": 1587597,
  },
  andes: {
    _hero: 1287145, _about: 20297229,
    "campera-cumbre-gore-tex": [24373671, 12503565], "campera-de-pluma-nahuel-800": 21224935, "buzo-polar-tronador": 4761867,
    "mochila-travesia-65-l": 15766937, "mochila-de-dia-frey-28-l": 1178525, "carpa-huemul-2-personas-4-estaciones": [14287, 16186703],
    "bolsa-de-dormir-lanin-5-c": 7340276, "bota-de-trekking-lenga-mid": 192467, "zapatilla-trail-arrayan": 19757663,
    "bastones-de-trekking-carbono": 19859216, "linterna-frontal-450-lumenes": 18331999, "brujula-de-navegacion-baliza": 26870851,
  },
  patitas: {
    _hero: 12928244, _about: 5938106,
    "alimento-nutrican-adulto-15-kg": [8473516, 8434744], "alimento-nutrican-cachorro-3-kg": 6568942, "huesitos-dentales-x-10": 8434641,
    "alimento-felino-pro-castrados-7-5-kg": 16618557, "arena-sanitaria-aglomerante-10-kg": 5822458, "rascador-torre-3-niveles": 7725966,
    "cama-acolchada-lavable-m": 11060015, "collar-y-correa-reflectivos": 4119781, "pelota-juguete-interactiva": 8434725,
    "fuente-bebedero-2-l": 31358309, "pipeta-antipulgas-perro-10-20-kg": 247968, "vitaminas-articulares-60-comprimidos": 8434670,
  },
}

const url = (id, w) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`
async function fetchImg(id, w) {
  const r = await fetch(url(id, w))
  if (!r.ok || !r.headers.get("content-type")?.startsWith("image/")) throw new Error(`foto ${id}: ${r.status}`)
  return Buffer.from(await r.arrayBuffer())
}

const sheetIdx = process.argv.indexOf("--sheet")
if (sheetIdx > -1) {
  // Hoja de contacto por tienda para revisar que cada foto corresponda a su producto.
  const dir = process.argv[sheetIdx + 1]
  mkdirSync(dir, { recursive: true })
  for (const [store, map] of Object.entries(photos)) {
    const items = Object.entries(map).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
    const tiles = await Promise.all(
      items.map(async ([k, id]) => {
        const img = await sharp(await fetchImg(id, 400)).resize(260, 195, { fit: "cover" }).toBuffer()
        const label = Buffer.from(`<svg width="260" height="30"><rect width="260" height="30" fill="#000"/><text x="6" y="20" font-size="13" fill="#fff" font-family="Arial">${k.slice(0, 34)}</text></svg>`)
        return sharp({ create: { width: 260, height: 225, channels: 3, background: "#fff" } }).composite([{ input: img, top: 0, left: 0 }, { input: label, top: 195, left: 0 }]).png().toBuffer()
      }),
    )
    const cols = 4
    const rows = Math.ceil(tiles.length / cols)
    await sharp({ create: { width: cols * 264, height: rows * 229, channels: 3, background: "#ddd" } })
      .composite(tiles.map((t, i) => ({ input: t, left: (i % cols) * 264, top: Math.floor(i / cols) * 229 })))
      .jpeg({ quality: 70 })
      .toFile(join(dir, `${store}.jpg`))
    console.log(`hoja ${store}: ${items.length} fotos`)
  }
  process.exit(0)
}

// ---- Subida a R2 y asignación a los productos
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const bucket = process.env.R2_BUCKET_NAME
const publicUrl = process.env.R2_PUBLIC_URL.replace(/\/$/, "")
let endpoint = (process.env.R2_ENDPOINT?.trim() || `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`).replace(/\/$/, "")
if (endpoint.endsWith(`/${bucket}`)) endpoint = endpoint.slice(0, -(bucket.length + 1))
const s3 = new S3Client({ region: "auto", endpoint, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY } })
const prefix = process.env.R2_KEY_PREFIX || "ecommerce"

async function upload(storeId, id, preset) {
  const out = await sharp(await fetchImg(id, preset === "banner" ? 2000 : 1600)).rotate().resize({ width: preset === "banner" ? 2000 : 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toBuffer({ resolveWithObject: true })
  const key = `${prefix}/${storeId}/${preset}/${randomUUID()}.webp`
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: out.data, ContentType: "image/webp", CacheControl: "public, max-age=31536000, immutable" }))
  return { src: `${publicUrl}/${key}`, width: out.info.width, height: out.info.height }
}

const heroOnly = process.argv.includes("--hero-only") ? process.argv[process.argv.indexOf("--hero-only") + 1] : null
if (heroOnly) {
  const { data: store } = await sb.from("ecommerce_stores").select("id, content").eq("slug", heroOnly).single()
  const hero = await upload(store.id, photos[heroOnly]._hero, "banner")
  await sb.from("ecommerce_stores").update({ content: { ...store.content, hero: { ...store.content.hero, imageUrl: hero.src } } }).eq("id", store.id)
  console.log(`✓ ${heroOnly}: portada nueva (${hero.width}×${hero.height})`)
  process.exit(0)
}

for (const [slug, map] of Object.entries(photos)) {
  const { data: store } = await sb.from("ecommerce_stores").select("id, content").eq("slug", slug).single()
  const { data: products } = await sb.from("ecommerce_products").select("id, slug, name").eq("store_id", store.id)
  let n = 0
  for (const p of products) {
    const ids = [map[p.slug]].flat().filter(Boolean)
    if (!ids.length) continue
    const images = []
    for (const id of ids) images.push({ ...(await upload(store.id, id, "product")), alt: p.name })
    await sb.from("ecommerce_products").update({ images, updated_at: new Date().toISOString() }).eq("id", p.id)
    n++
  }
  const hero = await upload(store.id, map._hero, "banner")
  const about = await upload(store.id, map._about, "banner")
  const content = { ...store.content, hero: { ...store.content.hero, imageUrl: hero.src }, about: { ...store.content.about, imageUrl: about.src } }
  await sb.from("ecommerce_stores").update({ content }).eq("id", store.id)
  console.log(`✓ ${slug}: ${n} productos con foto + portada y foto de empresa`)
}
