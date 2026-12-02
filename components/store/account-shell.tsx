import Link from "next/link"

export function AccountCard({ title, lead, children, footer }: { title: string; lead?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <section className="bg-ink px-4 py-10 md:py-20">
      <div className="mx-auto max-w-md rounded-brand bg-surface p-6 text-text shadow-2xl md:p-8">
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        {lead && <p className="mt-2 text-sm text-muted">{lead}</p>}
        <div className="mt-6">{children}</div>
        {footer && <div className="mt-6 border-t border-line pt-5 text-center text-sm text-muted">{footer}</div>}
      </div>
    </section>
  )
}

export const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="font-semibold text-text underline underline-offset-2">{children}</Link>
)
