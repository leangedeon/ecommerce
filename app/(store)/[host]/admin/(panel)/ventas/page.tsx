import { storeFromParams, type HostParams } from "@/lib/page"
import { storePayments } from "@/lib/mercadopago"
import { sellsOnline } from "@/lib/checkout"
import { PageHeader } from "@/components/admin/ui"
import { CheckoutSettingsForm } from "@/components/admin/checkout-settings"

export const metadata = { title: "Cobros y envíos" }

export default async function SalesSettings({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const payments = await storePayments(store.id).catch(() => ({}) as Awaited<ReturnType<typeof storePayments>>)
  return (
    <>
      <PageHeader title="Cobros y envíos" lead="Cómo compran tus clientes desde la web: entregas, precios, stock y Mercado Pago." />
      {!sellsOnline(store.salesMode) && (
        <div className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          Tu tienda está en modo <b>catálogo + WhatsApp</b>. Podés dejar esto listo: se aplica cuando tu proveedor habilite la venta online.
        </div>
      )}
      <CheckoutSettingsForm
        initial={store.checkout}
        salesMode={store.salesMode}
        mp={{ connected: !!payments.mpAccessTokenEnc, account: payments.mpAccount ?? null, publicKey: payments.mpPublicKey ?? "", hasSecret: !!payments.mpWebhookSecretEnc, updatedAt: payments.mpUpdatedAt ?? "" }}
        webhookUrl={`${store.url}/api/payments/mercadopago/webhook`}
      />
    </>
  )
}
