// Avisa al sitio que se actualizó la base. Uso: npm run revalidate
const url = `${process.env.APP_URL ?? "http://localhost:3000"}/api/platform/revalidate`
try {
  const r = await fetch(url, { method: "POST", headers: { "x-revalidate-secret": process.env.REVALIDATE_SECRET ?? "" } })
  console.log(r.ok ? `Caché actualizada (${(await r.json()).stores} tiendas)` : `No se pudo actualizar la caché: ${r.status}`)
} catch {
  console.log(`El sitio no está corriendo en ${url}: la caché se actualiza sola en menos de 1 hora.`)
}
