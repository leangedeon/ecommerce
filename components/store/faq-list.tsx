import { ChevronDown } from "lucide-react"
import type { Faq } from "@/lib/types"

/** Preguntas frecuentes con <details>: funcionan sin JS y el texto completo está en el HTML. */
export function FaqList({ items, headingLevel = "h3" }: { items: Faq[]; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel
  return (
    <div className="divide-y divide-line overflow-hidden rounded-brand bg-surface ring-1 ring-line">
      {items.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 md:px-6 md:py-5 [&::-webkit-details-marker]:hidden">
            <Heading className="text-base font-semibold md:text-lg">{f.q}</Heading>
            <ChevronDown className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="whitespace-pre-line px-5 pb-5 text-muted md:px-6 md:pb-6">{f.a}</p>
        </details>
      ))}
    </div>
  )
}
