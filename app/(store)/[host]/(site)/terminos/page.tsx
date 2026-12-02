import { storeFromParams, type HostParams } from "@/lib/page"
import { pageMetadata } from "@/lib/seo"
import { LegalPage } from "@/components/store/legal-page"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, { title: "Términos y condiciones", description: `Términos y condiciones de uso del sitio de ${store.name}.`, path: "/terminos" })
}

/** Texto base genérico. Cada cliente debería validarlo con sus legales. */
export default async function TermsPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return (
    <LegalPage store={store} path="/terminos" title="Términos y condiciones">
      <p>El uso de este sitio, operado por {store.legalName}, implica la aceptación de estos términos.</p>
      <h2>Precios e información</h2>
      <p>Los precios, especificaciones e imágenes publicados son de referencia y pueden cambiar sin previo aviso. La disponibilidad y el precio final se confirman en la cotización o en la factura correspondiente.</p>
      <h2>Consultas y presupuestos</h2>
      <p>Las consultas realizadas por el sitio o por WhatsApp no constituyen una compra. La operación se perfecciona al confirmar el presupuesto y el pago por los medios acordados.</p>
      <h2>Garantía y devoluciones</h2>
      <p>Los productos nuevos cuentan con la garantía legal y la del fabricante. Para compras a distancia rige el derecho de revocación de 10 días corridos previsto en la Ley 24.240 de Defensa del Consumidor, cuando corresponda. Podés usar el “Botón de arrepentimiento” escribiéndonos por cualquiera de nuestros canales.</p>
      <h2>Propiedad intelectual</h2>
      <p>Las marcas, logos y contenidos del sitio pertenecen a {store.legalName} o a sus respectivos titulares.</p>
      <h2>Contacto</h2>
      <p>{[store.contact.email, store.contact.phoneDisplay, [store.contact.street, store.contact.city].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}</p>
    </LegalPage>
  )
}
