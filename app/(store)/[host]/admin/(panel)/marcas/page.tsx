import { storeFromParams, type HostParams } from "@/lib/page"
import { adminBrands, adminProducts } from "@/lib/admin-data"
import { PageHeader } from "@/components/admin/ui"
import { BrandManager } from "@/components/admin/category-manager"

export default async function BrandsAdmin({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const [brands, products] = await Promise.all([adminBrands(store.id), adminProducts(store.id)])
  const counts = products.reduce<Record<string, number>>((acc, p) => (p.brandId ? { ...acc, [p.brandId]: (acc[p.brandId] ?? 0) + 1 } : acc), {})
  return (
    <>
      <PageHeader title="Marcas" />
      <BrandManager brands={brands} counts={counts} />
    </>
  )
}
