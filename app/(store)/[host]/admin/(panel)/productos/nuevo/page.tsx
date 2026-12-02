import { storeFromParams, type HostParams } from "@/lib/page"
import { adminBrands, adminCategories } from "@/lib/admin-data"
import { PageHeader } from "@/components/admin/ui"
import { ProductForm } from "@/components/admin/product-form"

export default async function NewProduct({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const [categories, brands] = await Promise.all([adminCategories(store.id), adminBrands(store.id)])
  return (
    <>
      <PageHeader title="Nuevo producto" back={{ href: "/admin/productos", label: "Productos" }} />
      <ProductForm categories={categories} brands={brands} defaults={{ currency: store.content.defaultCurrency, priceNote: store.content.priceNote }} storeUrl={store.url} />
    </>
  )
}
