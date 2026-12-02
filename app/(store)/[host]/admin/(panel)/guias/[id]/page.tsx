import { notFound } from "next/navigation"
import { storeFromParams } from "@/lib/page"
import { adminPost, adminProducts } from "@/lib/admin-data"
import { PageHeader } from "@/components/admin/ui"
import { PostForm } from "@/components/admin/post-form"

/** /admin/guias/nueva crea; /admin/guias/{id} edita. */
export default async function EditPost({ params }: { params: Promise<{ host: string; id: string }> }) {
  const store = await storeFromParams(params)
  const { id } = await params
  const post = id === "nueva" ? null : await adminPost(store.id, id)
  if (id !== "nueva" && !post) notFound()
  const products = (await adminProducts(store.id)).map((p) => ({ slug: p.slug, name: p.name }))
  return (
    <>
      <PageHeader title={post?.title ?? "Nueva guía"} back={{ href: "/admin/guias", label: "Guías" }} />
      <PostForm post={post ?? undefined} products={products} storeUrl={store.url} />
    </>
  )
}
