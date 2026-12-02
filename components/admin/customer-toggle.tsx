"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { setCustomerActive } from "@/lib/actions/store-admin"
import { Button } from "@/components/admin/ui"

export function CustomerToggle({ id, active }: { id: string; active: boolean }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <Button size="sm" variant="ghost" loading={pending} onClick={() => start(async () => { await setCustomerActive(id, !active); router.refresh() })}>
      {active ? "Bloquear" : "Desbloquear"}
    </Button>
  )
}
