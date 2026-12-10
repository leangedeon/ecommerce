"use client"

import { useState, useTransition } from "react"
import { Bell } from "lucide-react"
import { sendPushNotification } from "@/lib/actions/store-admin"
import { Button, Card, TextField } from "@/components/admin/ui"

/** Envío de notificaciones push a los visitantes suscriptos de la tienda. */
export function PushForm({ storeName, storeUrl }: { storeName: string; storeUrl: string }) {
  const [title, setTitle] = useState("")
  const [message, setMessage] = useState("")
  const [url, setUrl] = useState("")
  const [sending, start] = useTransition()
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})

  const send = () => {
    if (!confirm("¿Enviar la notificación a todos los suscriptos? No se puede deshacer.")) return
    setMsg({})
    start(async () => {
      const r = await sendPushNotification({ title, message, url })
      if (r.ok) {
        setMsg({ ok: "Notificación enviada." })
        setTitle("")
        setMessage("")
        setUrl("")
      } else setMsg({ error: r.error })
    })
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card title="Nueva notificación" description="Les llega a quienes activaron las notificaciones desde la portada de tu tienda.">
        <div className="space-y-4">
          <TextField label="Título" value={title} onChange={setTitle} maxLength={65} placeholder="¡Hoy 20% off en toda la tienda!" hint={`${title.length}/65`} />
          <TextField label="Mensaje" value={message} onChange={setMessage} multiline={3} placeholder="Solo por 24 horas. Aprovechá antes de que se termine." hint={`${message.length}/240`} />
          <TextField label="Enlace (opcional)" value={url} onChange={setUrl} placeholder="/productos" hint="A dónde lleva el clic. Una página de tu tienda; vacío abre la portada." />
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={send} loading={sending} disabled={!title.trim() || !message.trim()}>
              Enviar notificación
            </Button>
            {msg.ok && <p className="text-sm text-green-700" role="status">{msg.ok}</p>}
            {msg.error && <p className="text-sm text-red-600" role="alert">{msg.error}</p>}
          </div>
        </div>
      </Card>

      <Card title="Vista previa">
        <div className="flex gap-3 rounded-xl bg-zinc-100 p-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zinc-900 text-white">
            <Bell className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 text-sm">
            <p className="truncate font-semibold text-zinc-900">{title || "Título de la notificación"}</p>
            <p className="line-clamp-3 text-zinc-600">{message || "El mensaje aparece acá."}</p>
            <p className="mt-1 truncate text-xs text-zinc-400">{storeName} · {new URL(url || "/", storeUrl).host}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
