export function LoginCard({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-zinc-100 px-4 py-10 font-sans text-zinc-900 antialiased [--paper:#f4f4f5] [--line:#d4d4d8] [--signal:#18181b] [--signal-ink:#fff] [--muted:#71717a] [--radius:0.5rem]">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl ring-1 ring-zinc-200 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{subtitle}</p>
        <h1 className="mt-1 text-2xl font-bold">{title}</h1>
        <div className="mt-6">{children}</div>
        {footer && <div className="mt-6 border-t border-zinc-200 pt-4 text-center text-sm text-zinc-500">{footer}</div>}
      </div>
    </main>
  )
}
