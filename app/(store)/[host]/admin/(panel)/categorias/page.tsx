import { storeFromParams, type HostParams } from "@/lib/page"
import { adminCategories, adminProducts } from "@/lib/admin-data"
import { PageHeader } from "@/components/admin/ui"
import { CategoryManager } from "@/components/admin/category-manager"

export default async function CategoriesAdmin({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const [categories, products] = await Promise.all([adminCategories(store.id), adminProducts(store.id)])
  const counts = products.reduce<Record<string, number>>((acc, p) => (p.categoryId ? { ...acc, [p.categoryId]: (acc[p.categoryId] ?? 0) + 1 } : acc), {})
  return (
    <>
      <PageHeader title="Categorías" lead="Arman el menú y tienen su propia página en Google." />
      <CategoryManager categories={categories} counts={counts} />
    </>
  )
}
