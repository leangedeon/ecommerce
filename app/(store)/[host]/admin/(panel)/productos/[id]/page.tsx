import { notFound } from "next/navigation"
import { storeFromParams } from "@/lib/page"
import { adminBrands, adminCategories, adminProduct } from "@/lib/admin-data"
import { PageHeader } from "@/components/admin/ui"
import { ProductForm } from "@/components/admin/product-form"

export default async function EditProduct({ params }: { params: Promise<{ host: string; id: string }> }) {
  const store = await storeFromParams(params)
  const { id } = await params
  const [product, categories, brands] = await Promise.all([adminProduct(store.id, id), adminCategories(store.id), adminBrands(store.id)])
  if (!product) notFound()
  return (
    <>
      <PageHeader title={product.name} back={{ href: "/admin/productos", label: "Productos" }} />
      <ProductForm product={product} categories={categories} brands={brands} defaults={{ currency: store.content.defaultCurrency, priceNote: store.content.priceNote }} storeUrl={store.url} />
    </>
  )
}
