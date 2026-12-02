"use client"

import { useState, useTransition } from "react"
import { saveOrderNotes } from "@/lib/actions/store-admin"
import { Button, Textarea } from "@/components/admin/ui"

export function OrderNotes({ id, initial }: { id: string; initial: string }) {
  const [v, setV] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [pending, start] = useTransition()
  return (
    <div className="space-y-2">
      <Textarea value={v} onChange={(e) => setV(e.target.value)} rows={3} aria-label="Notas internas" placeholder="Ej: pagó por transferencia, despachar el lunes…" />
      <div className="flex items-center justify-end gap-3">
        {saved === v && v && <span className="text-xs text-zinc-500">Guardado</span>}
        <Button type="button" size="sm" variant="secondary" disabled={saved === v} loading={pending} onClick={() => start(async () => { const r = await saveOrderNotes(id, v); if (r.ok) setSaved(v) })}>
          Guardar nota
        </Button>
      </div>
    </div>
  )
}
