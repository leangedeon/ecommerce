"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { updateInquiry } from "@/lib/actions/store-admin"
import { Button, Select, Textarea } from "@/components/admin/ui"

export const inquiryStatus: Record<string, { label: string; tone: "red" | "amber" | "green" | "zinc" }> = {
  new: { label: "Nueva", tone: "red" },
  in_progress: { label: "En proceso", tone: "amber" },
  answered: { label: "Respondida", tone: "green" },
  closed: { label: "Cerrada", tone: "zinc" },
  spam: { label: "Spam", tone: "zinc" },
}

export function InquiryTools({ id, status, notes }: { id: string; status: string; notes: string }) {
  const router = useRouter()
  const [s, setS] = useState(status)
  const [n, setN] = useState(notes)
  const [saving, start] = useTransition()
  const [ok, setOk] = useState(false)
  const save = (patch: { status?: string; notes?: string }) =>
    start(async () => {
      await updateInquiry(id, patch)
      setOk(true)
      router.refresh()
    })
  return (
    <div className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium">Estado</span>
        <Select
          className="mt-1.5"
          value={s}
          onChange={(e) => {
            setS(e.target.value)
            save({ status: e.target.value })
          }}
        >
          {Object.entries(inquiryStatus).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </Select>
      </label>
      <label className="block">
        <span className="text-sm font-medium">Notas internas</span>
        <Textarea className="mt-1.5" rows={4} value={n} onChange={(e) => { setN(e.target.value); setOk(false) }} placeholder="Solo las ve tu equipo" />
      </label>
      <div className="flex items-center justify-end gap-3">
        {ok && <span className="text-sm text-emerald-700">Guardado</span>}
        <Button variant="secondary" loading={saving} onClick={() => save({ notes: n })}>Guardar nota</Button>
      </div>
    </div>
  )
}
