"use client"

import { useState, useTransition } from "react"
import { saveStorePush } from "@/lib/actions/platform"
import { Card, SaveBar, TextField } from "@/components/admin/ui"
import { planAllowsPush, planForPush } from "@/lib/plans"

/** App de OneSignal de la tienda: una por dominio, todas en la misma cuenta. */
export function PushTab({ storeId, siteUrl, plan, initial }: { storeId: string; siteUrl: string; plan: string; initial: { appId: string; hasKey: boolean; envFallback: boolean } }) {
  const [appId, setAppId] = useState(initial.appId)
  const [apiKey, setApiKey] = useState("")
  const [hasKey, setHasKey] = useState(initial.hasKey)
  const [saving, start] = useTransition()
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})
  const changedApp = appId.trim().toLowerCase() !== initial.appId

  return (
    <div className="space-y-6">
      {!planAllowsPush(plan) && (
        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          Las notificaciones push están disponibles desde el plan <b>{planForPush()}</b>. Podés dejarlo configurado: se activa cuando la tienda suba de plan.
        </div>
      )}
      <Card title="App de OneSignal" description="Cada tienda necesita su propia app de OneSignal, porque una app funciona en un solo dominio. Pueden estar todas en la misma cuenta.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="App ID"
            value={appId}
            onChange={(v) => {
              setAppId(v)
              setMsg({})
            }}
            placeholder="00000000-0000-0000-0000-000000000000"
            autoComplete="off"
            hint={initial.envFallback ? "Vacío: usa la app del .env (solo funciona si es de este dominio)." : "Vacío: la tienda no muestra notificaciones."}
          />
          <TextField
            label="API key"
            type="password"
            value={apiKey}
            onChange={(v) => {
              setApiKey(v)
              setMsg({})
            }}
            placeholder={hasKey && !changedApp ? "••••••••••••" : "os_v2_app_…"}
            autoComplete="new-password"
            hint={hasKey && !changedApp ? "Ya hay una guardada (cifrada). Escribí una nueva solo para reemplazarla." : "Se guarda cifrada. Sin key, la tienda no puede enviar."}
          />
        </div>
        <details className="mt-4 rounded-lg bg-zinc-50 p-3 text-sm text-zinc-600">
          <summary className="cursor-pointer font-medium text-zinc-800">Cómo crear la app en OneSignal</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>En OneSignal: <b>New App/Website</b> → Web → Typical Site.</li>
            <li>
              Site URL: <span className="select-all font-mono">{siteUrl}</span>
            </li>
            <li>No hace falta subir archivos: el service worker ya está publicado en cada dominio.</li>
            <li>
              En <b>Settings → Push &amp; In-App → Web → Permission Prompt Setup</b>, editá el <b>Push Slide Prompt</b> y apagá <b>Auto-prompt</b> (o
              quitalo). Si no, OneSignal muestra su propio aviso en inglés además del cartel de la tienda.
            </li>
            <li>
              En <b>Settings → Keys &amp; IDs</b> copiá el App ID y creá una API key para esta app.
            </li>
          </ol>
        </details>
        <SaveBar
          saving={saving}
          message={msg.ok}
          error={msg.error}
          onSave={() =>
            start(async () => {
              const r = await saveStorePush(storeId, { appId, apiKey })
              if (!r.ok) return setMsg({ error: r.error })
              setHasKey(!!appId.trim() && (!!apiKey.trim() || (hasKey && !changedApp)))
              setApiKey("")
              setMsg({ ok: "Guardado. El sitio ya se actualizó." })
            })
          }
        />
      </Card>
    </div>
  )
}
