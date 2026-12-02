import Link from "next/link"

export default function NotFound() {
  return (
    <main className="grid min-h-[70vh] place-items-center bg-ink px-4 text-center text-on-ink">
      <div>
        <p className="font-display text-8xl font-bold text-signal">404</p>
        <h1 className="mt-4 font-display text-3xl font-bold">No encontramos esta página</h1>
        <p className="mt-2 text-on-ink/60">Puede que el producto ya no esté publicado.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex h-12 items-center rounded-brand bg-signal px-6 font-semibold text-signal-ink">Ir al inicio</Link>
          <Link href="/productos" className="inline-flex h-12 items-center rounded-brand border border-on-ink/20 px-6 font-semibold">Ver catálogo</Link>
        </div>
      </div>
    </main>
  )
}
