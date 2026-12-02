"use client"

import type { Contact, Social, WhatsappArea } from "@/lib/types"
import { Card, TextField } from "@/components/admin/ui"
import { ListEditor } from "@/components/admin/list-editor"
import { slugify } from "@/lib/utils"

const socials: { key: keyof Social; label: string }[] = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "youtube", label: "YouTube" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "tiktok", label: "TikTok" },
  { key: "x", label: "X / Twitter" },
  { key: "mercadolibre", label: "Mercado Libre" },
]

export function ContactTab({ value: c, onChange }: { value: Contact; onChange: (v: Contact) => void }) {
  const set = <K extends keyof Contact>(k: K, v: Contact[K]) => onChange({ ...c, [k]: v })
  return (
    <div className="space-y-6">
      <Card title="WhatsApp" description="El botón flotante, los botones de las fichas y el simulador abren este número con el mensaje armado.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Número (solo dígitos, con código de país)" hint="Argentina celular: 549 + área sin 0 + número sin 15. Ej: 5491164893256" value={c.whatsapp} onChange={(v) => set("whatsapp", v.replace(/\D/g, ""))} inputMode="numeric" />
          <TextField label="Cómo se muestra" value={c.whatsappDisplay} onChange={(v) => set("whatsappDisplay", v)} placeholder="+54 9 11 6489-3256" />
        </div>
        <div className="mt-4">
          <TextField label="Saludo del chat" value={c.whatsappGreeting} onChange={(v) => set("whatsappGreeting", v)} multiline={2} />
        </div>
        <p className="mb-2 mt-5 text-sm font-medium">Áreas para derivar</p>
        <p className="mb-3 text-xs text-zinc-500">Se eligen en el chat y también son los motivos del formulario de contacto.</p>
        <ListEditor
          value={c.whatsappAreas as unknown as Record<string, string>[]}
          onChange={(v) => set("whatsappAreas", (v as unknown as WhatsappArea[]).map((a) => ({ ...a, id: a.id || slugify(a.label) })))}
          fields={[{ key: "label", placeholder: "Área (ej: Repuestos)" }, { key: "hint", placeholder: "Ayuda (ej: Por código o modelo)" }]}
          empty={{ id: "", label: "", hint: "" }}
          addLabel="Agregar área"
          max={8}
        />
      </Card>

      <Card title="Teléfono y email">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Teléfono (para llamar)" hint="Formato internacional: +541143435600" value={c.phone} onChange={(v) => set("phone", v.replace(/[^\d+]/g, ""))} inputMode="tel" />
          <TextField label="Cómo se muestra" value={c.phoneDisplay} onChange={(v) => set("phoneDisplay", v)} placeholder="+54 11 4343-5600" />
          <TextField label="Email público" type="email" value={c.email} onChange={(v) => set("email", v)} />
          <TextField label="Horario de atención" value={c.hours} onChange={(v) => set("hours", v)} placeholder="Lunes a viernes de 8 a 17 h" />
        </div>
      </Card>

      <Card title="Dirección" description="Alimenta el negocio local en Google (LocalBusiness) y el botón “Cómo llegar”.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Calle y número" value={c.street} onChange={(v) => set("street", v)} />
          <TextField label="Localidad" value={c.city} onChange={(v) => set("city", v)} />
          <TextField label="Provincia" value={c.region} onChange={(v) => set("region", v)} />
          <TextField label="Código postal" value={c.postalCode} onChange={(v) => set("postalCode", v)} />
          <TextField label="Búsqueda en Maps" value={c.mapsQuery} onChange={(v) => set("mapsQuery", v)} placeholder="Perdriel 481, Barracas, CABA" />
          <TextField label="Link del perfil de Google Maps" value={c.mapsUrl} onChange={(v) => set("mapsUrl", v)} placeholder="https://maps.app.goo.gl/…" />
          <TextField label="Latitud" value={c.lat?.toString() ?? ""} onChange={(v) => set("lat", v === "" || isNaN(+v) ? null : +v)} inputMode="decimal" />
          <TextField label="Longitud" value={c.lng?.toString() ?? ""} onChange={(v) => set("lng", v === "" || isNaN(+v) ? null : +v)} inputMode="decimal" />
        </div>
      </Card>

      <Card title="Datos fiscales">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="CUIT" value={c.cuit} onChange={(v) => set("cuit", v)} placeholder="30-12345678-9" />
          <TextField label="Link del QR de Data Fiscal (ARCA)" hint="Obligatorio para vender online. Se muestra en el footer." value={c.afipDataFiscalUrl} onChange={(v) => set("afipDataFiscalUrl", v)} />
        </div>
      </Card>

      <Card title="Redes sociales" description="Solo perfiles reales: también se publican en los datos estructurados (sameAs).">
        <div className="grid gap-4 sm:grid-cols-2">
          {socials.map((s) => (
            <TextField key={s.key} label={s.label} value={c.social[s.key] ?? ""} onChange={(v) => set("social", { ...c.social, [s.key]: v.trim() })} placeholder="https://" inputMode="url" />
          ))}
        </div>
      </Card>
    </div>
  )
}
