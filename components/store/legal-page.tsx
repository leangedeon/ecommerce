import type { Store } from "@/lib/types"
import { PageHero } from "@/components/store/page-hero"

export function LegalPage({ store, path, title, children }: { store: Store; path: string; title: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero store={store} path={path} crumbs={[{ name: title }]} title={title} />
      <article className="prose-store mx-auto max-w-3xl px-4 py-10 md:px-6 md:py-16">{children}</article>
    </>
  )
}
