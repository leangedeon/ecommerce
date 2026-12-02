/** Inyecta datos estructurados schema.org. Escapa `<` para que no se pueda cerrar el <script>. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
}
