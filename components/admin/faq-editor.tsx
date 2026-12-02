"use client"

import { useState, useTransition } from "react"
import { saveFaqs } from "@/lib/actions/store-admin"
import { ListEditor } from "@/components/admin/list-editor"
import { Card, SaveBar } from "@/components/admin/ui"

type Row = { question: string; answer: string; topic: string }

export function FaqEditor({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial)
  const [saving, start] = useTransition()
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})
  return (
    <Card description="Aparecen en /preguntas-frecuentes, en la home y como resultado enriquecido en Google. Agrupalas con el tema.">
      <ListEditor
        value={rows}
        onChange={(v) => {
          setRows(v)
          setMsg({})
        }}
        fields={[{ key: "topic", placeholder: "Tema (ej: Envíos)" }, { key: "question", placeholder: "Pregunta", multiline: true }, { key: "answer", placeholder: "Respuesta", multiline: true }]}
        empty={{ question: "", answer: "", topic: rows.at(-1)?.topic ?? "" }}
        addLabel="Agregar pregunta"
      />
      <SaveBar
        saving={saving}
        message={msg.ok}
        error={msg.error}
        onSave={() =>
          start(async () => {
            const r = await saveFaqs(rows)
            setMsg(r.ok ? { ok: "Guardado" } : { error: r.error })
          })
        }
      />
    </Card>
  )
}
