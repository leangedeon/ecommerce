import { storeFromParams, type HostParams } from "@/lib/page"
import { pageMetadata } from "@/lib/seo"
import { LegalPage } from "@/components/store/legal-page"

export async function generateMetadata({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  return pageMetadata(store, { title: "Política de privacidad", description: `Cómo ${store.name} trata tus datos personales (Ley 25.326).`, path: "/privacidad" })
}

/** Texto base genérico (Ley 25.326). Cada cliente debería validarlo con sus legales. */
export default async function PrivacyPage({ params }: { params: HostParams }) {
  const store = await storeFromParams(params)
  const email = store.contact.email
  return (
    <LegalPage store={store} path="/privacidad" title="Política de privacidad">
      <p>{store.legalName}{store.contact.cuit && ` (CUIT ${store.contact.cuit})`} es responsable del tratamiento de los datos personales que se recolectan en este sitio, conforme a la Ley 25.326 de Protección de los Datos Personales.</p>
      <h2>Qué datos recolectamos</h2>
      <p>Los que nos das al completar formularios, crear una cuenta o escribirnos (nombre, email, teléfono, empresa y el contenido de tu consulta), y datos técnicos de navegación si aceptás las cookies de medición.</p>
      <h2>Para qué los usamos</h2>
      <ul><li>Responder tus consultas y enviarte presupuestos.</li><li>Gestionar tu cuenta y tus favoritos.</li><li>Medir y mejorar el sitio y nuestras campañas, solo con tu consentimiento.</li></ul>
      <h2 id="cookies">Cookies</h2>
      <p>Usamos cookies necesarias para el funcionamiento del sitio (sesión y preferencias). Las cookies analíticas y publicitarias se activan únicamente si las aceptás en el banner, y podés cambiar tu elección en cualquier momento desde “Configurar cookies” al pie de la página.</p>
      <h2>Tus derechos</h2>
      <p>Podés acceder, rectificar, actualizar o suprimir tus datos escribiendo a {email ? <a href={`mailto:${email}`}>{email}</a> : "nuestro email de contacto"}. La Agencia de Acceso a la Información Pública, órgano de control de la Ley 25.326, atiende denuncias y reclamos relacionados con el incumplimiento de las normas sobre protección de datos personales.</p>
    </LegalPage>
  )
}
