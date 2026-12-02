import { Fragment } from "react"
import { slugify } from "@/lib/utils"

/**
 * Markdown simple para guías y textos largos: ## y ### títulos, listas con - y
 * 1., citas con > (como destacado), tablas con | y **negrita**. Se renderiza en
 * el servidor: 0 KB de JS y todo el texto en el HTML para buscadores e IA.
 */

function inline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g)
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>
    const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link && /^(https?:\/\/|\/|mailto:|tel:)/.test(link[2])) return <a key={i} href={link[2]}>{link[1]}</a>
    return <Fragment key={i}>{p}</Fragment>
  })
}

export function headingsOf(md: string) {
  return md
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => ({ id: slugify(l.slice(3)), text: l.slice(3).trim() }))
}

export function Markdown({ source }: { source: string }) {
  const blocks = source.replace(/\r/g, "").split(/\n{2,}/)
  return (
    <div className="prose-store">
      {blocks.map((b, i) => {
        const lines = b.split("\n").filter(Boolean)
        if (!lines.length) return null
        const first = lines[0]
        if (first.startsWith("## ")) return <h2 key={i} id={slugify(first.slice(3))}>{inline(first.slice(3))}</h2>
        if (first.startsWith("### ")) return <h3 key={i}>{inline(first.slice(4))}</h3>
        if (lines.every((l) => l.startsWith("- "))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>
        if (lines.every((l) => /^\d+\.\s/.test(l))) return <ol key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\.\s/, ""))}</li>)}</ol>
        if (first.startsWith("> "))
          return (
            <aside key={i} className="mt-6 rounded-brand border-l-4 border-signal bg-signal-soft p-5 text-[#1a1a1a]">
              {inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "))}
            </aside>
          )
        const tableStart = lines.findIndex((l) => l.startsWith("|"))
        if (tableStart !== -1 && lines.slice(tableStart).every((l) => l.startsWith("|"))) {
          const caption = tableStart > 0 ? lines.slice(0, tableStart).join(" ").replace(/^Tabla:\s*/, "") : ""
          const rows = lines.slice(tableStart).filter((l) => !/^\|\s*-/.test(l)).map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()))
          const [head, ...body] = rows
          return (
            <div key={i} className="mt-6 overflow-x-auto rounded-brand ring-1 ring-line">
              <table className="w-full min-w-[480px] text-left text-sm">
                {caption && <caption className="bg-paper px-4 py-2 text-left text-xs text-muted">{caption}</caption>}
                <thead className="bg-ink text-on-ink">
                  <tr>{head.map((h, j) => <th key={j} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-line bg-surface">
                  {body.map((r, j) => (
                    <tr key={j}>{r.map((c, k) => (k === 0 ? <th key={k} scope="row" className="px-4 py-3 font-medium">{c}</th> : <td key={k} className="px-4 py-3">{c}</td>))}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        return <p key={i}>{inline(lines.join(" "))}</p>
      })}
    </div>
  )
}
