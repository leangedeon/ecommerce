import { storeFromParams, type HostParams } from "@/lib/page"
import { storePayments } from "@/lib/mercadopago"
import { sellsOnline } from "@/lib/checkout"
import { planAllowsSales, planForSales } from "@/lib/plans"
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
          Tu tienda está en modo <b>catálogo + WhatsApp</b>. {planAllowsSales(store.plan, "cart") ? "Podés dejar esto listo: se aplica cuando se active la venta online." : `Los pedidos con carrito están disponibles desde el plan ${planForSales("cart")}.`}
        </div>
      )}
      <CheckoutSettingsForm
        initial={store.checkout}
        salesMode={store.salesMode}
        plan={store.plan}
        mp={{ connected: !!payments.mpAccessTokenEnc, account: payments.mpAccount ?? null, publicKey: payments.mpPublicKey ?? "", hasSecret: !!payments.mpWebhookSecretEnc, updatedAt: payments.mpUpdatedAt ?? "" }}
        webhookUrl={`${store.url}/api/payments/mercadopago/webhook`}
      />
    </>
  )
}
