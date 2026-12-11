import { notFound } from "next/navigation"
import { getStoreRowById } from "@/lib/stores"
import { normalizeStore, defaultMail, merge } from "@/lib/defaults"
import { storeHostSuffix } from "@/lib/hosts"
import { adminStaff } from "@/lib/admin-data"
import { PageHeader } from "@/components/admin/ui"
import { StoreEditor } from "@/components/admin/store-editor"
import { ImpersonateButton } from "@/components/admin/impersonate-button"
import { BillingCard } from "@/components/admin/billing-card"
import { isBillingBlocked } from "@/lib/billing-rules"
import { db, T } from "@/lib/db"

export default async function StorePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params
  const row = await getStoreRowById(id)
  if (!row) notFound()
  const store = normalizeStore(row, { asSaved: true })
  const mail = merge(defaultMail, row.mail)
  const staff = await adminStaff(id)
  const { data: owner } = row.owner_user_id ? await db().from(T.users).select("name, email").eq("id", row.owner_user_id).maybeSingle() : { data: null }
  return (
    <>
      <PageHeader
        title={store.name}
        lead={store.url.replace(/^https?:\/\//, "")}
        back={{ href: "/superadmin", label: "Tiendas" }}
        actions={
          <>
            <a href={store.url} target="_blank" rel="noopener" className="inline-flex h-11 items-center rounded-lg bg-white px-4 text-sm font-semibold ring-1 ring-zinc-300">Ver sitio</a>
            <ImpersonateButton storeId={id} className="rounded-lg bg-zinc-900 px-4 text-white hover:bg-zinc-800 h-11" />
          </>
        }
      />
      <div className="mb-6">
        <BillingCard storeId={id} status={row.billing_status ?? "exempt"} paidUntil={row.paid_until ?? null} billing={row.billing ?? {}} owner={owner} blocked={isBillingBlocked(row)} />
      </div>
      <StoreEditor
        store={store}
        general={{ name: row.name, legalName: row.legal_name, slug: row.slug, customDomain: row.custom_domain ?? "", status: row.status, salesMode: row.sales_mode, plan: row.plan, notes: row.notes }}
        mail={{ gmailUser: mail.gmailUser, fromName: mail.fromName, notifyTo: mail.notifyTo, hasPassword: !!mail.gmailAppPasswordEnc, reportDaily: !!row.reports?.daily, reportRecipients: row.reports?.recipients ?? "" }}
        push={{ appId: row.push?.appId ?? "", hasKey: !!row.push?.apiKeyEnc, envFallback: !!process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID }}
        staff={staff}
        hostSuffix={storeHostSuffix()}
        initialTab={(await searchParams).tab}
      />
    </>
  )
}
