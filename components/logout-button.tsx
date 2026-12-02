"use client"

import { LogOut } from "lucide-react"

export function LogoutButton({ endpoint, redirectTo = "/", className = "" }: { endpoint: string; redirectTo?: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch(endpoint, { method: "POST" })
        window.location.href = redirectTo
      }}
      className={`flex min-h-10 items-center gap-2 text-sm ${className}`}
    >
      <LogOut className="h-4 w-4" aria-hidden="true" /> Cerrar sesión
    </button>
  )
}
