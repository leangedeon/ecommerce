import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { Post } from "@/lib/types"

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-brand bg-paper ring-1 ring-line">
      {post.coverUrl && (
        <div className="relative aspect-[16/9]">
          <Image src={post.coverUrl} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-signal-strong">{post.kind}</span>
        <h3 className="mt-2 font-display text-2xl font-bold leading-tight">
          <Link href={`/guias/${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{post.excerpt}</p>
        <span className="mt-auto flex items-center gap-1 pt-5 text-sm font-semibold">
          Leer <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </article>
  )
}
