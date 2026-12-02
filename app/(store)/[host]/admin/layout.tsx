/** Todo /admin se renderiza por request (sesión): nunca se cachea. */
export const dynamic = "force-dynamic"

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return children
}
