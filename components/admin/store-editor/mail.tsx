"use client"

import { useState, useTransition } from "react"
import { saveStoreMail, saveStoreReports, sendReportNow, sendTestMail } from "@/lib/actions/platform"
import { Button, Card, SaveBar, TextField, Toggle } from "@/components/admin/ui"
import { planAllowsReports, planForReports } from "@/lib/plans"

type MailInitial = { gmailUser: string; fromName: string; notifyTo: string; hasPassword: boolean; reportDaily: boolean; reportRecipients: string }

export function MailTab({ storeId, plan, initial }: { storeId: string; plan: string; initial: MailInitial }) {
  const [f, setF] = useState({ gmailUser: initial.gmailUser, appPassword: "", fromName: initial.fromName, notifyTo: initial.notifyTo })
  const [hasPassword, setHasPassword] = useState(initial.hasPassword)
  const [saving, start] = useTransition()
  const [testing, startTest] = useTransition()
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})
  const [testTo, setTestTo] = useState("")
  const set = (k: keyof typeof f, v: string) => {
    setF((x) => ({ ...x, [k]: v }))
    setMsg({})
  }
  return (
    <div className="space-y-6">
      <Card title="Cuenta de Gmail de la tienda" description="Desde acá salen los avisos de consultas nuevas, la confirmación al cliente, la bienvenida y la recuperación de contraseña.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Cuenta de Gmail" type="email" value={f.gmailUser} onChange={(v) => set("gmailUser", v)} placeholder="ventas.tienda@gmail.com" autoComplete="off" />
          <TextField label="Clave de aplicación" type="password" hint={hasPassword ? "Ya hay una guardada (cifrada). Escribí una nueva solo para reemplazarla." : "16 letras. No es la contraseña de Gmail."} value={f.appPassword} onChange={(v) => set("appPassword", v)} placeholder={hasPassword ? "•••• •••• •••• ••••" : "abcd efgh ijkl mnop"} autoComplete="new-password" />
          <TextField label="Nombre del remitente" value={f.fromName} onChange={(v) => set("fromName", v)} />
          <TextField label="Avisos de consultas a" hint="Vacío: a la misma cuenta de Gmail." type="email" value={f.notifyTo} onChange={(v) => set("notifyTo", v)} />
        </div>
        <details className="mt-4 rounded-lg bg-zinc-50 p-3 text-sm text-zinc-600">
          <summary className="cursor-pointer font-medium text-zinc-800">Cómo crear la clave de aplicación</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Entrá a la cuenta de Google de la tienda y activá la verificación en 2 pasos.</li>
            <li>Andá a <span className="font-mono">myaccount.google.com/apppasswords</span>.</li>
            <li>Creá una con el nombre “Sitio web” y copiá las 16 letras acá.</li>
          </ol>
        </details>
        <SaveBar
          saving={saving}
          message={msg.ok}
          error={msg.error}
          onSave={() =>
            start(async () => {
              const r = await saveStoreMail(storeId, f)
              if (!r.ok) return setMsg({ error: r.error })
              if (f.appPassword) setHasPassword(true)
              setF((x) => ({ ...x, appPassword: "" }))
              setMsg({ ok: "Guardado" })
            })
          }
        />
      </Card>
      <Card title="Probar el envío" description="Guardá primero y mandá un email de prueba.">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <TextField label="Enviar a" type="email" value={testTo} onChange={setTestTo} className="flex-1" />
          <Button
            type="button"
            variant="secondary"
            loading={testing}
            disabled={!testTo}
            onClick={() =>
              startTest(async () => {
                const r = await sendTestMail(storeId, testTo)
                setMsg(r.ok ? { ok: `Enviado a ${testTo}. Revisá la bandeja (y spam).` } : { error: `No salió: ${r.error}` })
              })
            }
          >
            Enviar prueba
          </Button>
        </div>
        {(msg.ok || msg.error) && <p className={`mt-3 text-sm ${msg.error ? "text-red-600" : "text-emerald-700"}`}>{msg.error ?? msg.ok}</p>}
      </Card>
      <ReportCard storeId={storeId} plan={plan} initial={initial} hasAccount={!!initial.gmailUser && hasPassword} />
    </div>
  )
}

/** Reporte diario de ventas y visitas: sale a las 8 (ARG) con la cuenta de Gmail de arriba. */
function ReportCard({ storeId, plan, initial, hasAccount }: { storeId: string; plan: string; initial: MailInitial; hasAccount: boolean }) {
  const [daily, setDaily] = useState(initial.reportDaily)
  const [recipients, setRecipients] = useState(initial.reportRecipients)
  const [saved, setSaved] = useState({ daily: initial.reportDaily, recipients: initial.reportRecipients })
  const [saving, start] = useTransition()
  const [sending, startSend] = useTransition()
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({})
  const dirty = daily !== saved.daily || recipients.trim() !== saved.recipients

  return (
    <Card title="Reporte diario por email" description="Todos los días a las 8 (hora de Argentina) llega un resumen de ayer: ventas, más vendidos, visitas, consultas y lo que queda por atender. Los lunes suma la semana.">
      {!planAllowsReports(plan) && (
        <div className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          El reporte diario está disponible desde el plan <b>{planForReports()}</b>. Podés dejarlo configurado: empieza a salir cuando la tienda suba de plan.
        </div>
      )}
      {!hasAccount && <p className="mb-4 text-sm text-amber-800">Sale con la cuenta de Gmail de arriba: configurala primero.</p>}
      <div className="space-y-4">
        <Toggle label="Enviar el reporte todos los días" checked={daily} onChange={(v) => { setDaily(v); setMsg({}) }} />
        <TextField
          label="Destinatarios"
          hint="Separados por punto y coma (;)."
          value={recipients}
          onChange={(v) => { setRecipients(v); setMsg({}) }}
          placeholder="dueno@tienda.com; ventas@tienda.com"
          autoComplete="off"
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          type="button"
          loading={saving}
          disabled={!dirty}
          onClick={() =>
            start(async () => {
              const r = await saveStoreReports(storeId, { daily, recipients })
              if (!r.ok) return setMsg({ error: r.error })
              const clean = r.data?.recipients ?? ""
              setRecipients(clean)
              setSaved({ daily, recipients: clean })
              setMsg({ ok: daily ? "Guardado. El próximo sale mañana a las 8." : "Guardado. El reporte está desactivado." })
            })
          }
        >
          Guardar
        </Button>
        <Button
          type="button"
          variant="secondary"
          loading={sending}
          disabled={dirty || !saved.recipients || !hasAccount}
          onClick={() =>
            startSend(async () => {
              const r = await sendReportNow(storeId)
              setMsg(r.ok ? { ok: `Enviado a ${r.data?.to.join(", ")}. Revisá la bandeja (y spam).` } : { error: `No salió: ${r.error}` })
            })
          }
        >
          Enviar el de ayer ahora
        </Button>
      </div>
      {(msg.ok || msg.error) && <p className={`mt-3 text-sm ${msg.error ? "text-red-600" : "text-emerald-700"}`}>{msg.error ?? msg.ok}</p>}
    </Card>
  )
}
