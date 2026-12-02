/** QR de Data Fiscal (AFIP/ARCA, formulario 960). Obligatorio para sitios que venden. */
export function AfipDataFiscal({ url }: { url: string }) {
  if (!url) return null
  return (
    <a href={url} target="_blank" rel="noopener" aria-label="Data Fiscal de AFIP">
      {/* La imagen la provee AFIP y debe usarse tal cual. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="https://www.afip.gob.ar/images/f960/DATAWEB.jpg" alt="Data Fiscal AFIP" width={52} height={72} loading="lazy" decoding="async" />
    </a>
  )
}
