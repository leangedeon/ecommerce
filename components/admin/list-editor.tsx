"use client"

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"

/**
 * Editor de listas repetibles (especificaciones, estadísticas, preguntas…).
 * `fields` define las columnas de cada fila.
 */
export function ListEditor<T extends Record<string, string>>({
  value,
  onChange,
  fields,
  addLabel = "Agregar",
  empty,
  max,
}: {
  value: T[]
  onChange: (v: T[]) => void
  fields: { key: keyof T & string; placeholder: string; wide?: boolean; multiline?: boolean; options?: string[] }[]
  addLabel?: string
  empty: T
  max?: number
}) {
  const set = (i: number, k: keyof T, v: string) => onChange(value.map((row, j) => (j === i ? { ...row, [k]: v } : row)))
  const move = (i: number, d: number) => {
    const next = [...value]
    const [it] = next.splice(i, 1)
    next.splice(i + d, 0, it)
    onChange(next)
  }
  return (
    <div className="space-y-2">
      {value.map((row, i) => (
        <div key={i} className="flex gap-2 rounded-lg bg-zinc-50 p-2 ring-1 ring-zinc-200">
          <div className={`grid flex-1 gap-2 ${fields.length > 1 && !fields.some((f) => f.multiline) ? "sm:grid-cols-[repeat(var(--cols),minmax(0,1fr))]" : ""}`} style={{ ["--cols" as string]: fields.map((f) => (f.wide ? 2 : 1)).reduce((a, b) => a + b, 0) }}>
            {fields.map((f) =>
              f.options ? (
                <select key={f.key} value={row[f.key]} onChange={(e) => set(i, f.key, e.target.value)} aria-label={f.placeholder} className="h-10 w-full rounded bg-white px-2 text-base ring-1 ring-zinc-200 md:text-sm">
                  {f.options.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : f.multiline ? (
                <textarea key={f.key} value={row[f.key]} onChange={(e) => set(i, f.key, e.target.value)} placeholder={f.placeholder} aria-label={f.placeholder} rows={3} className="w-full rounded bg-white px-2 py-2 text-base ring-1 ring-zinc-200 md:text-sm" />
              ) : (
                <input key={f.key} value={row[f.key]} onChange={(e) => set(i, f.key, e.target.value)} placeholder={f.placeholder} aria-label={f.placeholder} className={`h-10 w-full rounded bg-white px-2 text-base ring-1 ring-zinc-200 md:text-sm ${f.wide ? "sm:col-span-2" : ""}`} />
              ),
            )}
          </div>
          <div className="flex shrink-0 flex-col">
            <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Subir" className="grid h-8 w-8 place-items-center rounded text-zinc-500 hover:bg-zinc-200 disabled:opacity-30">
              <ArrowUp className="h-4 w-4" />
            </button>
            <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Bajar" className="grid h-8 w-8 place-items-center rounded text-zinc-500 hover:bg-zinc-200 disabled:opacity-30">
              <ArrowDown className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Quitar" className="grid h-8 w-8 place-items-center rounded text-red-600 hover:bg-red-50">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
      {(!max || value.length < max) && (
        <button type="button" onClick={() => onChange([...value, { ...empty }])} className="flex min-h-10 items-center gap-1.5 text-sm font-semibold text-zinc-700 hover:text-zinc-900">
          <Plus className="h-4 w-4" /> {addLabel}
        </button>
      )}
    </div>
  )
}

/** Lista de textos simples (destacados, etiquetas). */
export function StringList({ value, onChange, placeholder, addLabel }: { value: string[]; onChange: (v: string[]) => void; placeholder: string; addLabel?: string }) {
  return (
    <ListEditor
      value={value.map((v) => ({ v }))}
      onChange={(rows) => onChange(rows.map((r) => r.v))}
      fields={[{ key: "v", placeholder }]}
      empty={{ v: "" }}
      addLabel={addLabel}
    />
  )
}
