"use client"

import { useTransition } from "react"
import { impersonateUrl } from "@/lib/actions/platform"
import { cn } from "@/lib/utils"

/** Abre el panel de la tienda (en su dominio) ya logueado como superadmin. */
export function ImpersonateButton({ storeId, className, label = "Entrar al panel" }: { storeId: string; className?: string; label?: string }) {
  const [pending, start] = useTransition()
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await impersonateUrl(storeId)
          if (r.ok && r.data) window.open(r.data as string, "_blank", "noopener")
          else alert(r.ok ? "Error" : r.error)
        })
      }
      className={cn("flex h-12 items-center justify-center text-sm font-semibold hover:bg-zinc-50 disabled:opacity-50", className)}
    >
      {pending ? "Abriendo…" : label}
    </button>
  )
}
