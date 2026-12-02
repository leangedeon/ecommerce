import Link from "next/link"
import { Plus } from "lucide-react"
import { storeFromParams, type HostParams } from "@/lib/page"
import { adminPosts } from "@/lib/admin-data"
import { formatDate } from "@/lib/utils"
import { Badge, EmptyState, LinkButton, PageHeader } from "@/components/admin/ui"

export default async function PostsAdmin({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const posts = await adminPosts(store.id)
  return (
    <>
      <PageHeader title="Guías" lead="Contenido que posiciona en Google y en los buscadores con IA." actions={<LinkButton href="/admin/guias/nueva"><Plus className="h-4 w-4" /> Nueva guía</LinkButton>} />
      {posts.length ? (
        <ul className="divide-y divide-zinc-100 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-zinc-200">
          {posts.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/guias/${p.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-zinc-50">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{p.title}</span>
                  <span className="block text-xs text-zinc-500">{p.kind} · {formatDate(p.updatedAt)}</span>
                </span>
                {!p.published && <Badge tone="amber">Borrador</Badge>}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Sin guías" text="Una guía de compra bien escrita trae visitas de Google durante años." action={<LinkButton href="/admin/guias/nueva">Escribir la primera</LinkButton>} />
      )}
    </>
  )
}
