import { Plus } from "lucide-react"
import { storeFromParams, type HostParams } from "@/lib/page"
import { adminCategories, adminProducts } from "@/lib/admin-data"
import { LinkButton, PageHeader } from "@/components/admin/ui"
import { ProductList } from "@/components/admin/product-list"

export default async function ProductsAdmin({ params, searchParams }: { params: HostParams; searchParams: Promise<{ filtro?: string }> }) {
  const store = await storeFromParams(params)
  const [products, categories] = await Promise.all([adminProducts(store.id), adminCategories(store.id)])
  return (
    <>
      <PageHeader title="Productos" lead="En la computadora, precio y stock se editan directo en la lista." actions={<LinkButton href="/admin/productos/nuevo"><Plus className="h-4 w-4" /> Nuevo producto</LinkButton>} />
      <ProductList products={products} categories={categories} initialFilter={(await searchParams).filtro} />
    </>
  )
}
