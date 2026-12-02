"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Search } from "lucide-react"

export function HeroSearch({ placeholder = "¿Qué estás buscando?" }: { placeholder?: string }) {
  const router = useRouter()
  const [q, setQ] = useState("")
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        router.push(`/productos${q ? `?q=${encodeURIComponent(q)}` : ""}`)
      }}
      className="flex w-full max-w-xl rounded-brand bg-white p-1.5 shadow-2xl"
    >
      <Search className="ml-3 h-5 w-5 self-center text-[#71717a]" aria-hidden="true" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        enterKeyHint="search"
        className="h-12 min-w-0 flex-1 bg-transparent px-3 text-base text-[#18181b] outline-none placeholder:text-[#71717a]"
      />
      <button type="submit" className="rounded-brand bg-signal px-4 text-sm font-bold text-signal-ink sm:px-5">
        Buscar
      </button>
    </form>
  )
}
