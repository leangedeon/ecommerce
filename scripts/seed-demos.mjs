// Tres tiendas de demostración (marcas inventadas) para mostrar la plataforma en distintos rubros.
// Quedan en borrador: se ven, pero no se indexan en Google.
// Uso: npm run seed:demos
// WhatsApp: si definís DEMO_WHATSAPP (solo dígitos) en .env.local, los botones abren ese número.
import { createClient } from "@supabase/supabase-js"

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const WA = (process.env.DEMO_WHATSAPP ?? "").replace(/\D/g, "")
const must = ({ data, error }) => {
  if (error) throw new Error(error.message)
  return data
}
const slug = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
const specs = (o) => Object.entries(o).map(([label, value]) => ({ label, value }))
const daysAgo = (n) => new Date(Date.now() - n * 86400_000).toISOString()

// ---------------------------------------------------------------------------
// 1. LUMBRE CASA · muebles y deco de diseño (CABA)
// ---------------------------------------------------------------------------
const lumbre = {
  store: {
    slug: "lumbre",
    plan: "profesional",
    name: "Lumbre Casa",
    legal_name: "Lumbre Casa S.R.L.",
    status: "draft",
    sales_mode: "catalog",
    modules: { search: true, compare: false, finance: false, guides: true, faq: true, brands: false, accounts: true, favorites: true, whatsappWidget: true, consentBanner: true },
    branding: {
      colors: { primary: "#b45a3c", dark: "#2a211c", paper: "#f6f1ea", surface: "#fffdf9", text: "#2a211c" },
      font: "playfair", radius: "none", uppercaseHeadings: false, placeholder: "soft", heroStyle: "split",
    },
    contact: {
      whatsapp: WA, whatsappDisplay: "+54 9 11 3987-2210",
      whatsappGreeting: "¡Hola! 🌿 ¿Buscás algo para tu casa? Te asesoramos con medidas, telas y tiempos de entrega.",
      whatsappAreas: [
        { id: "ventas", label: "Asesoramiento y ventas", hint: "Medidas, telas, terminaciones" },
        { id: "proyectos", label: "Proyectos a medida", hint: "Arquitectos y estudios de diseño" },
        { id: "envios", label: "Envíos y entregas", hint: "Estado de tu pedido" },
      ],
      phone: "", phoneDisplay: "", email: "hola@lumbrecasa.com.ar",
      street: "Gorriti 4870", city: "Palermo, CABA", region: "Ciudad Autónoma de Buenos Aires", postalCode: "C1414BJL", country: "AR",
      mapsQuery: "Gorriti 4870, Palermo, CABA", hours: "Lunes a sábados de 10 a 19 h",
      social: {},
    },
    seo: {
      title: "Lumbre Casa · Muebles de diseño y deco hechos en Argentina",
      description: "Sofás, mesas, iluminación y objetos de diseño fabricados en madera maciza por artesanos argentinos. Showroom en Palermo y envíos a todo el país.",
      keywords: ["muebles de diseño", "sofás a medida", "mesas de madera maciza", "deco", "Palermo"],
      businessType: "FurnitureStore", priceRange: "$$$",
      knowsAbout: ["Muebles de madera maciza", "Diseño de interiores", "Iluminación decorativa"],
    },
    content: {
      topbar: ["Envíos a todo el país", "Hasta 6 cuotas sin interés"],
      hero: {
        eyebrow: "Muebles y objetos de diseño",
        title: "Muebles hechos para",
        highlight: "quedarse.",
        lead: "Madera maciza, telas nobles y oficio. Cada pieza se fabrica a pedido en nuestro taller de Villa Crespo.",
        chips: ["Sofás", "Mesas", "Lámparas", "Vajilla"],
        imageUrl: "", productSlug: "sofa-tres-cuerpos-paloma",
      },
      stats: [
        { value: "12 años", label: "fabricando en Buenos Aires" },
        { value: "+4.000", label: "casas amuebladas" },
        { value: "30 días", label: "de fabricación promedio" },
        { value: "5 años", label: "de garantía en estructuras" },
      ],
      pillarsTitle: "Diseño que se siente en las manos",
      pillars: [
        { icon: "Leaf", title: "Madera certificada", text: "Usamos paraíso, roble y guatambú de forestaciones responsables." },
        { icon: "Award", title: "Hecho por artesanos", text: "Cada pieza pasa por las manos de un carpintero y un tapicero." },
        { icon: "Truck", title: "Entrega e instalación", text: "Llevamos y armamos en CABA y GBA. Al interior, por transporte." },
        { icon: "CreditCard", title: "Cuotas sin interés", text: "Hasta 6 cuotas con todas las tarjetas bancarias." },
      ],
      featuredTitle: "Lo más elegido",
      featuredLead: "Piezas que vuelven a pedirse temporada tras temporada.",
      about: {
        title: "Un taller, no una fábrica",
        body: "Lumbre nació en 2013 en un galpón de Villa Crespo con dos bancos de carpintero y una idea simple: muebles honestos, de materiales nobles, que duren generaciones.\n\nHoy somos un equipo de 18 personas entre carpinteros, tapiceros y diseñadoras. Seguimos fabricando todo a pedido, para que cada pieza se adapte a tu espacio.",
        imageUrl: "",
      },
      cta: { title: "¿Armamos tu living juntos?", text: "Mandanos fotos y medidas: te proponemos opciones en el día.", button: "Pedir asesoramiento" },
      homeSections: ["categories", "featured", "about", "pillars", "byCategory", "guides", "faq", "cta"],
      defaultCurrency: "ARS", priceNote: "", quoteLabel: "Consultar", catalogLabel: "Colección",
      footerText: "Muebles y objetos de diseño fabricados a pedido en Buenos Aires.", shipsNationwide: true,
    },
    mail: { fromName: "Lumbre Casa" },
  },
  categories: [
    { name: "Living", description: "Sofás, sillones y mesas ratonas para el corazón de la casa.", intro: "Sofás con estructura de madera maciza y espuma de alta densidad, tapizados en lino, pana o bouclé. Todas las medidas se pueden adaptar." },
    { name: "Comedor", description: "Mesas de madera maciza y sillas que acompañan cada comida." },
    { name: "Dormitorio", description: "Respaldos, mesas de luz y textiles para descansar mejor." },
    { name: "Iluminación", description: "Lámparas de pie, colgantes y veladores con luz cálida." },
    { name: "Deco", description: "Objetos, cerámica y textiles para terminar cada ambiente." },
  ],
  products: [
    ["Living", "Sofá tres cuerpos Paloma", "Sofá", 1890000, 2150000, "Más vendido", true, "Estructura de paraíso macizo y almohadones de pluma. Tapizado en lino lavado.", { Medidas: "220 × 95 × 80 cm", Estructura: "Paraíso macizo", Tapizado: "Lino lavado (12 colores)", Fabricación: "30 días" }, ["Funda removible", "Medidas a pedido"]],
    ["Living", "Sillón Bruma bouclé", "Sillón", 845000, null, "Nuevo", true, "Sillón envolvente tapizado en bouclé crudo, ideal para un rincón de lectura.", { Medidas: "85 × 80 × 75 cm", Tapizado: "Bouclé crudo", Patas: "Roble aceitado" }, ["Hecho a mano"]],
    ["Living", "Mesa ratona Canto", "Mesa ratona", 520000, null, "", false, "Tapa de guatambú con canto redondeado y patas torneadas.", { Medidas: "110 × 60 × 40 cm", Madera: "Guatambú", Terminación: "Aceite natural" }, []],
    ["Living", "Puff Nido", "Puff", 189000, null, "", false, "Puff redondo de lana tejida a mano en el norte argentino.", { Diámetro: "55 cm", Material: "Lana de oveja" }, ["Tejido en Salta"]],
    ["Comedor", "Mesa de comedor Ombú 8 personas", "Mesa de comedor", 1420000, null, "Más vendido", true, "Mesa de roble macizo con patas en V. Se fabrica en 4 largos.", { Medidas: "220 × 95 cm", Madera: "Roble macizo", Capacidad: "8 personas" }, ["Largo a medida"]],
    ["Comedor", "Silla Junco", "Silla", 168000, 189000, "", false, "Silla de paraíso con asiento de junco tejido.", { Medidas: "45 × 50 × 80 cm", Asiento: "Junco natural" }, []],
    ["Comedor", "Aparador Delta", "Aparador", 1190000, null, "", false, "Aparador de tres puertas con frentes acanalados.", { Medidas: "180 × 45 × 80 cm", Madera: "Paraíso" }, []],
    ["Dormitorio", "Respaldo Alba para cama 2 plazas", "Respaldo de cama", 410000, null, "", true, "Respaldo tapizado en pana con costuras verticales.", { Medidas: "160 × 110 cm", Tapizado: "Pana" }, []],
    ["Dormitorio", "Mesa de luz Lenga", "Mesa de luz", 235000, null, "", false, "Mesa de luz con cajón y estante abierto.", { Medidas: "45 × 38 × 55 cm", Madera: "Lenga" }, []],
    ["Iluminación", "Lámpara de pie Farol", "Lámpara de pie", 298000, null, "Nuevo", true, "Pantalla de lino y base de hierro forjado. Luz cálida y regulable.", { Altura: "160 cm", Pantalla: "Lino", Lámpara: "E27 LED cálida" }, ["Dimmer incluido"]],
    ["Iluminación", "Colgante Mimbre Grande", "Lámpara colgante", 176000, null, "", false, "Colgante de mimbre tejido a mano.", { Diámetro: "60 cm", Material: "Mimbre" }, []],
    ["Deco", "Juego de 4 tazas de gres", "Tazas de cerámica", 64000, null, "", false, "Tazas de gres esmaltado hechas por ceramistas de Tigre.", { Capacidad: "300 ml", Material: "Gres" }, []],
    ["Deco", "Vela de soja Higuera", "Vela aromática", 32000, null, "", false, "Vela de cera de soja con aroma a higo y cedro.", { Duración: "45 horas", Peso: "250 g" }, []],
    ["Deco", "Espejo redondo Sol", "Espejo", 215000, null, "", false, "Espejo con marco de roble macizo.", { Diámetro: "80 cm" }, []],
  ],
  faqs: [
    ["Compras", "¿Los muebles se fabrican a pedido?", "Sí. Fabricamos cada pieza cuando la pedís, en unos 30 días hábiles. Algunos modelos tienen stock para entrega inmediata: lo ves en la ficha."],
    ["Compras", "¿Puedo cambiar medidas o telas?", "Sí. La mayoría de los sofás, mesas y respaldos se pueden hacer a medida y en más de 40 telas. Escribinos y te pasamos opciones."],
    ["Pagos", "¿Qué formas de pago aceptan?", "Transferencia, débito y tarjetas de crédito en hasta 6 cuotas sin interés. Para fabricar pedimos una seña del 50 %."],
    ["Envíos", "¿Hacen envíos al interior?", "Sí, a todo el país por transporte. En CABA y GBA entregamos e instalamos con nuestro equipo."],
    ["Showroom", "¿Puedo ver los muebles en persona?", "Claro. El showroom de Palermo abre de lunes a sábados de 10 a 19 h. Ahí también podés ver y tocar todas las telas."],
  ],
  posts: [
    {
      title: "Cómo elegir el tamaño de sofá para tu living", kind: "Guía",
      excerpt: "Medidas, circulación y proporciones para que el sofá no se coma el ambiente.",
      answer: "Dejá al menos 60 cm de paso alrededor del sofá y 40 cm entre el sofá y la mesa ratona. Como regla, el sofá debería ocupar dos tercios de la pared donde se apoya.",
      body: "## La regla de los dos tercios\n\nUn sofá se ve proporcionado cuando ocupa alrededor de dos tercios del largo de la pared. En una pared de 3,30 m, el ideal está entre 2,10 y 2,30 m.\n\n## Circulación\n\n- 60 cm de paso libre en los recorridos principales.\n- 40 a 45 cm entre el sofá y la mesa ratona.\n- 2 a 3 m entre el sofá y la tele, según el tamaño de pantalla.\n\n## Profundidad\n\nLos sofás de 95 cm de profundidad son los más cómodos para recostarse. En livings chicos, uno de 85 cm libera espacio sin perder confort.\n\n> **Tip del taller** Marcá el contorno del sofá con cinta de papel en el piso antes de decidir. Vas a ver enseguida si el ambiente respira.",
      product_slugs: ["sofa-tres-cuerpos-paloma", "mesa-ratona-canto", "sillon-bruma-boucle"],
    },
    {
      title: "Madera maciza o enchapada: qué conviene", kind: "Comparativa",
      excerpt: "Diferencias de durabilidad, precio y mantenimiento entre los dos tipos de madera.",
      answer: "La madera maciza dura décadas y se puede lijar y restaurar; la enchapada es más económica y estable, pero no admite restauraciones profundas.",
      body: "## Diferencias principales\n\nTabla: Maciza vs. enchapada\n| | Maciza | Enchapada |\n| --- | --- | --- |\n| Durabilidad | Décadas | 10 a 15 años |\n| Restauración | Se lija y renueva | Limitada |\n| Precio | Más alto | Más accesible |\n| Estabilidad | Puede moverse con la humedad | Muy estable |\n\n## Cuándo elegir cada una\n\nPara mesas, sillas y estructuras que se usan todos los días, la maciza es la mejor inversión. Para frentes grandes, como placares, el enchapado evita torceduras.",
      product_slugs: ["mesa-de-comedor-ombu-8-personas", "aparador-delta"],
    },
  ],
}

// ---------------------------------------------------------------------------
// 2. ANDES OUTDOOR · equipamiento de montaña (Bariloche)
// ---------------------------------------------------------------------------
const andes = {
  store: {
    slug: "andes",
    plan: "premium",
    name: "Andes Outdoor",
    legal_name: "Andes Outdoor S.A.",
    status: "draft",
    sales_mode: "catalog",
    modules: { search: true, compare: true, finance: false, guides: true, faq: true, brands: true, accounts: true, favorites: true, whatsappWidget: true, consentBanner: true },
    branding: {
      colors: { primary: "#f26b1d", dark: "#122620", paper: "#f3f5f2", surface: "#ffffff", text: "#122620" },
      font: "oswald", radius: "md", uppercaseHeadings: true, placeholder: "soft", heroStyle: "full",
    },
    contact: {
      whatsapp: WA, whatsappDisplay: "+54 9 294 455-1820",
      whatsappGreeting: "¡Hola! 🏔️ ¿Preparando una salida? Contanos a dónde vas y te ayudamos a armar el equipo.",
      whatsappAreas: [
        { id: "equipo", label: "Asesoramiento de equipo", hint: "Trekking, escalada, esquí" },
        { id: "alquiler", label: "Alquiler", hint: "Carpas, bolsas, bastones" },
        { id: "postventa", label: "Garantías y cambios", hint: "Talles y reparaciones" },
      ],
      phone: "", phoneDisplay: "", email: "ventas@andesoutdoor.com.ar",
      street: "Mitre 412", city: "San Carlos de Bariloche, Río Negro", region: "Río Negro", postalCode: "R8400", country: "AR",
      mapsQuery: "Mitre 412, San Carlos de Bariloche", hours: "Todos los días de 9 a 21 h",
      social: {},
    },
    seo: {
      title: "Andes Outdoor · Equipamiento de montaña, trekking y camping",
      description: "Camperas técnicas, mochilas, carpas y calzado de trekking probados en la Patagonia. Asesoramiento de guías, alquiler de equipo y envíos a todo el país.",
      keywords: ["equipo de montaña", "trekking", "camperas técnicas", "carpas", "Bariloche"],
      businessType: "SportingGoodsStore", priceRange: "$$",
      knowsAbout: ["Trekking", "Montañismo", "Camping", "Equipamiento técnico de montaña"],
    },
    content: {
      topbar: ["Envíos gratis desde $150.000", "Cambios sin cargo por 30 días"],
      hero: {
        eyebrow: "Trekking · Montaña · Camping",
        title: "Equipo probado en la",
        highlight: "Patagonia.",
        lead: "Todo lo que necesitás para tu próxima salida, elegido y testeado por guías de montaña de Bariloche.",
        chips: ["Camperas", "Mochilas", "Carpas", "Botas"],
        imageUrl: "", productSlug: "campera-cumbre-gore-tex",
      },
      stats: [
        { value: "+300", label: "productos técnicos" },
        { value: "15", label: "guías asesores" },
        { value: "48 h", label: "despacho a todo el país" },
        { value: "4,9 ★", label: "valoración de clientes" },
      ],
      pillarsTitle: "Salí con lo justo y lo mejor",
      pillars: [
        { icon: "Users", title: "Asesoran guías", text: "Te atiende gente que sube al cerro todas las semanas." },
        { icon: "ShieldCheck", title: "Garantía extendida", text: "2 años en camperas y carpas. Reparamos en nuestro taller." },
        { icon: "RefreshCw", title: "Cambios fáciles", text: "Probá el talle en casa: si no va, lo cambiamos sin costo." },
        { icon: "Truck", title: "Envíos a todo el país", text: "Despachamos en 48 h. Gratis desde $150.000." },
      ],
      featuredTitle: "Lo que llevamos nosotros",
      featuredLead: "La selección de nuestros guías para esta temporada.",
      about: {
        title: "Nacimos en el cerro",
        body: "Andes Outdoor abrió en 2009 como una pequeña tienda de alquiler de equipo al pie del Cerro Otto. Hoy somos el punto de encuentro de quienes salen a la montaña en Bariloche.\n\nProbamos cada producto en condiciones reales antes de venderlo: si no lo usaríamos nosotros, no lo recomendamos.",
        imageUrl: "",
      },
      cta: { title: "¿A dónde vas?", text: "Contanos tu ruta y te armamos la lista de equipo.", button: "Hablar con un guía" },
      homeSections: ["categories", "featured", "pillars", "brands", "byCategory", "guides", "faq", "cta"],
      defaultCurrency: "ARS", priceNote: "", quoteLabel: "Consultar", catalogLabel: "Equipo",
      footerText: "Equipamiento técnico de montaña, trekking y camping desde Bariloche.", shipsNationwide: true,
    },
    mail: { fromName: "Andes Outdoor" },
  },
  brands: [
    ["Andes Pro", "Nuestra línea propia, diseñada y testeada en Bariloche."],
    ["Cumbre", "Indumentaria técnica para alta montaña."],
    ["Lenga", "Calzado de trekking con suela de alto agarre."],
    ["Huemul", "Carpas y refugios para condiciones patagónicas."],
  ],
  categories: [
    { name: "Camperas", description: "Impermeables, de pluma y softshell para cada capa." },
    { name: "Mochilas", description: "De día, de travesía y de ataque, de 20 a 75 litros." },
    { name: "Carpas y camping", description: "Carpas, bolsas de dormir y todo para acampar." },
    { name: "Calzado", description: "Botas y zapatillas de trekking impermeables." },
    { name: "Accesorios", description: "Bastones, linternas frontales y navegación." },
  ],
  products: [
    ["Camperas", "Cumbre", "Campera Cumbre Gore-Tex", "Campera impermeable", 489000, 559000, "Más vendido", true, "Campera de tres capas, impermeable y respirable, para lluvia y viento patagónico.", { Membrana: "Gore-Tex 3 capas", Peso: "420 g", Impermeabilidad: "28.000 mm", Talles: "S a XXL" }, ["Capucha compatible con casco", "Cierres sellados"]],
    ["Camperas", "Andes Pro", "Campera de pluma Nahuel 800", "Campera de pluma", 365000, null, "Nuevo", true, "Pluma de ganso 800 fill: abriga como una bolsa de dormir y entra en un bolsillo.", { Relleno: "Pluma 800 fill", Peso: "310 g", "Temperatura de confort": "-10 °C" }, ["Comprimible en su bolsillo"]],
    ["Camperas", "Cumbre", "Buzo polar Tronador", "Polar técnico", 128000, null, "", false, "Polar de 200 g, cálido y de secado rápido.", { Material: "Polartec 200", Peso: "380 g" }, []],
    ["Mochilas", "Andes Pro", "Mochila Travesía 65 L", "Mochila de travesía", 298000, null, "Más vendido", true, "Espaldar regulable y cinturón acolchado para travesías de varios días.", { Capacidad: "65 + 10 L", Peso: "1,9 kg", Espaldar: "Regulable" }, ["Funda de lluvia incluida"]],
    ["Mochilas", "Cumbre", "Mochila de día Frey 28 L", "Mochila de día", 142000, null, "", false, "Liviana, con porta bastones y compartimento para hidratación.", { Capacidad: "28 L", Peso: "850 g" }, []],
    ["Carpas y camping", "Huemul", "Carpa Huemul 2 personas 4 estaciones", "Carpa", 690000, null, "", true, "Carpa de montaña con doble techo y varillas de aluminio para viento fuerte.", { Capacidad: "2 personas", Peso: "2,6 kg", Estaciones: "4", Columna: "5.000 mm" }, ["Resiste vientos de 90 km/h"]],
    ["Carpas y camping", "Andes Pro", "Bolsa de dormir Lanín -5 °C", "Bolsa de dormir", 215000, null, "", false, "Bolsa tipo momia con relleno sintético, ideal para refugios y camping de invierno.", { "Temperatura de confort": "-5 °C", Peso: "1,4 kg" }, []],
    ["Calzado", "Lenga", "Bota de trekking Lenga Mid", "Bota de trekking", 318000, 349000, "", true, "Bota impermeable de caña media con suela de alto agarre en roca y barro.", { Membrana: "Impermeable", Peso: "1,1 kg el par", Talles: "36 a 46" }, ["Cambio de talle sin cargo"]],
    ["Calzado", "Lenga", "Zapatilla Trail Arrayán", "Zapatilla de trail", 196000, null, "Nuevo", false, "Zapatilla liviana para senderos y trail running.", { Drop: "6 mm", Peso: "290 g" }, []],
    ["Accesorios", "Andes Pro", "Bastones de trekking carbono", "Bastón de trekking", 98000, null, "", false, "Par de bastones de carbono plegables en tres tramos.", { Material: "Carbono", Peso: "420 g el par" }, []],
    ["Accesorios", "Cumbre", "Linterna frontal 450 lúmenes", "Linterna frontal", 54000, null, "", false, "Frontal recargable por USB-C con modo rojo.", { Potencia: "450 lm", Autonomía: "40 h" }, []],
    ["Accesorios", "Andes Pro", "Brújula de navegación Baliza", "Brújula", 36000, null, "", false, "Brújula de base transparente con escala para mapas.", { Precisión: "2°" }, []],
  ],
  faqs: [
    ["Talles", "¿Cómo elijo el talle de una campera técnica?", "Elegí tu talle habitual si la vas a usar sobre una capa liviana, o uno más si vas a llevar pluma debajo. Si no te queda, la cambiamos sin costo dentro de los 30 días."],
    ["Envíos", "¿Cuánto tarda el envío?", "Despachamos en 48 h hábiles. A CABA y Córdoba llega en 3 a 5 días; a la Patagonia, en 2 a 4."],
    ["Alquiler", "¿Alquilan equipo?", "Sí, en el local de Bariloche alquilamos carpas, bolsas de dormir, bastones, crampones y raquetas de nieve. Reservá por WhatsApp."],
    ["Garantía", "¿Qué cubre la garantía?", "Defectos de fabricación por 2 años en camperas, carpas y mochilas de nuestra línea Andes Pro. Además reparamos cierres y costuras en el taller."],
  ],
  posts: [
    {
      title: "Qué llevar a un trekking de un día en la montaña", kind: "Checklist",
      excerpt: "La lista que usan nuestros guías para salir seguros y livianos.",
      answer: "Para un trekking de un día llevá: capas de abrigo, campera impermeable, 2 litros de agua, comida, linterna frontal, botiquín, protector solar y un mapa o GPS.",
      body: "## Las 10 cosas que nunca faltan\n\n1. Campera impermeable, aunque el día esté lindo.\n2. Una capa de abrigo (polar o pluma).\n3. 2 litros de agua por persona.\n4. Comida de marcha: frutos secos, barras, sándwiches.\n5. Linterna frontal con baterías cargadas.\n6. Botiquín básico.\n7. Protector solar y anteojos.\n8. Gorro y guantes.\n9. Mapa, brújula o GPS.\n10. Celular cargado y alguien que sepa a dónde fuiste.\n\n> **Regla de oro** En la montaña el clima cambia en minutos. Si dudás, llevá la capa extra.",
      product_slugs: ["campera-cumbre-gore-tex", "mochila-de-dia-frey-28-l", "linterna-frontal-450-lumenes"],
    },
    {
      title: "Pluma o sintético: qué abrigo conviene", kind: "Comparativa",
      excerpt: "Peso, abrigo, humedad y precio de los dos rellenos más usados.",
      answer: "La pluma abriga más por gramo y comprime mejor; el sintético conserva el abrigo cuando se moja y es más barato. Para clima seco y frío, pluma; para clima húmedo, sintético.",
      body: "## Comparativa rápida\n\nTabla: Pluma vs. sintético\n| | Pluma | Sintético |\n| --- | --- | --- |\n| Abrigo por peso | Excelente | Bueno |\n| Mojado | Pierde abrigo | Mantiene abrigo |\n| Compresión | Muy alta | Media |\n| Precio | Más alto | Más accesible |",
      product_slugs: ["campera-de-pluma-nahuel-800", "bolsa-de-dormir-lanin-5-c"],
    },
  ],
}

// ---------------------------------------------------------------------------
// 3. PATITAS MARKET · pet shop (Córdoba)
// ---------------------------------------------------------------------------
const patitas = {
  store: {
    slug: "patitas",
    plan: "esencial",
    name: "Patitas Market",
    legal_name: "Patitas Market S.A.S.",
    status: "draft",
    sales_mode: "catalog",
    modules: { search: true, compare: false, finance: false, guides: true, faq: true, brands: true, accounts: true, favorites: true, whatsappWidget: true, consentBanner: true },
    branding: {
      colors: { primary: "#ff7a1a", dark: "#fff1e2", paper: "#fffaf4", surface: "#ffffff", text: "#2b1d4e" },
      font: "poppins", radius: "lg", uppercaseHeadings: false, placeholder: "soft", heroStyle: "simple",
    },
    contact: {
      whatsapp: WA, whatsappDisplay: "+54 9 351 612-4408",
      whatsappGreeting: "¡Hola! 🐾 ¿Para quién es? Contanos si es perro o gato y te recomendamos lo mejor.",
      whatsappAreas: [
        { id: "pedidos", label: "Hacer un pedido", hint: "Alimento y accesorios" },
        { id: "suscripcion", label: "Suscripción mensual", hint: "Tu alimento todos los meses" },
        { id: "consultas", label: "Consultas", hint: "Talles, porciones, marcas" },
      ],
      phone: "", phoneDisplay: "", email: "hola@patitasmarket.com.ar",
      street: "Av. Rafael Núñez 4560", city: "Cerro de las Rosas, Córdoba", region: "Córdoba", postalCode: "X5009", country: "AR",
      mapsQuery: "Av. Rafael Núñez 4560, Córdoba", hours: "Lunes a sábados de 9 a 20 h",
      social: {},
    },
    seo: {
      title: "Patitas Market · Alimento y accesorios para perros y gatos en Córdoba",
      description: "Alimento balanceado, snacks, juguetes y accesorios para perros y gatos. Envío en el día en Córdoba capital y suscripción mensual con descuento.",
      keywords: ["pet shop Córdoba", "alimento para perros", "alimento para gatos", "accesorios mascotas", "envío en el día"],
      businessType: "PetStore", priceRange: "$$",
      knowsAbout: ["Alimentación de perros", "Alimentación de gatos", "Accesorios para mascotas"],
    },
    content: {
      topbar: ["Envío en el día en Córdoba capital", "10 % off con suscripción"],
      hero: {
        eyebrow: "Pet shop online",
        title: "Todo para tu mejor amigo,",
        highlight: "en el día.",
        lead: "Alimento, snacks y accesorios para perros y gatos. Pedí antes de las 14 h y te llega hoy.",
        chips: ["Alimento perro", "Alimento gato", "Juguetes", "Antipulgas"],
        imageUrl: "", productSlug: "alimento-nutrican-adulto-15-kg",
      },
      stats: [
        { value: "+8.000", label: "familias peludas" },
        { value: "Hoy", label: "si pedís antes de las 14 h" },
        { value: "10 %", label: "off con suscripción" },
        { value: "+600", label: "productos" },
      ],
      pillarsTitle: "Por qué nos eligen",
      pillars: [
        { icon: "Zap", title: "Envío en el día", text: "En Córdoba capital, pedí antes de las 14 h y llega hoy." },
        { icon: "RefreshCw", title: "Suscripción mensual", text: "Tu alimento todos los meses, con 10 % de descuento." },
        { icon: "Heart", title: "Asesoran veterinarios", text: "Te ayudamos a elegir el alimento según edad y tamaño." },
        { icon: "Percent", title: "Precios de mayorista", text: "Comprás bolsas grandes al mejor precio de la ciudad." },
      ],
      featuredTitle: "Los favoritos de la manada",
      featuredLead: "",
      about: {
        title: "Una tienda hecha por amantes de los animales",
        body: "Patitas Market empezó en 2018 repartiendo alimento en bicicleta por el Cerro. Hoy tenemos un local, una flota de motos y miles de clientes que reciben su pedido el mismo día.\n\nNuestro equipo incluye dos veterinarias que te asesoran gratis por WhatsApp.",
        imageUrl: "",
      },
      cta: { title: "¿Se le está terminando el alimento?", text: "Pedilo ahora y llega hoy.", button: "Pedir por WhatsApp" },
      homeSections: ["categories", "featured", "pillars", "brands", "byCategory", "faq", "guides", "cta"],
      defaultCurrency: "ARS", priceNote: "", quoteLabel: "Pedir", catalogLabel: "Productos",
      footerText: "Pet shop online con envío en el día en Córdoba capital.", shipsNationwide: false,
    },
    mail: { fromName: "Patitas Market" },
  },
  brands: [
    ["NutriCan", "Alimento balanceado premium para perros."],
    ["Felino Pro", "Alimento y snacks para gatos de todas las edades."],
    ["Patitas", "Accesorios y juguetes de nuestra marca propia."],
    ["VetCare", "Cuidado y salud para perros y gatos."],
  ],
  categories: [
    { name: "Perros", description: "Alimento, snacks y todo para perros de cualquier tamaño." },
    { name: "Gatos", description: "Alimento, arena y juguetes para gatos." },
    { name: "Accesorios", description: "Camas, collares, correas, comederos y juguetes." },
    { name: "Salud e higiene", description: "Antipulgas, vitaminas, shampoo y cuidado diario." },
  ],
  products: [
    ["Perros", "NutriCan", "Alimento NutriCan adulto 15 kg", "Alimento para perro adulto", 58900, 64500, "Más vendido", true, "Alimento premium para perros adultos de razas medianas y grandes, con carne como primer ingrediente.", { Peso: "15 kg", Etapa: "Adulto", Tamaño: "Mediano y grande", Proteína: "26 %" }, ["Envío en el día", "10 % off con suscripción"]],
    ["Perros", "NutriCan", "Alimento NutriCan cachorro 3 kg", "Alimento para perro cachorro", 18900, null, "", true, "Para cachorros de hasta 12 meses, con DHA para el desarrollo.", { Peso: "3 kg", Etapa: "Cachorro" }, []],
    ["Perros", "Patitas", "Huesitos dentales x 10", "Snack hueso dental", 6900, null, "Nuevo", false, "Snacks que ayudan a limpiar los dientes.", { Unidades: "10" }, []],
    ["Gatos", "Felino Pro", "Alimento Felino Pro castrados 7,5 kg", "Alimento para gato castrado", 42500, null, "Más vendido", true, "Fórmula para gatos castrados con control de peso y cuidado urinario.", { Peso: "7,5 kg", Etapa: "Adulto castrado" }, ["Envío en el día"]],
    ["Gatos", "Patitas", "Arena sanitaria aglomerante 10 kg", "Arena para gato", 15400, null, "", false, "Arena de bentonita que forma bloques firmes y controla olores.", { Peso: "10 kg" }, []],
    ["Gatos", "Patitas", "Rascador torre 3 niveles", "Rascador para gato", 64900, null, "", true, "Torre de sisal con cucha y plataformas.", { Altura: "90 cm" }, []],
    ["Accesorios", "Patitas", "Cama acolchada lavable M", "Cama para mascota", 38900, 44900, "", true, "Cama con base antideslizante y funda que se lava en lavarropas.", { Medidas: "70 × 55 cm" }, []],
    ["Accesorios", "Patitas", "Collar y correa reflectivos", "Collar y correa", 14900, null, "", false, "Set reflectivo para paseos de noche.", { Talles: "S, M y L" }, []],
    ["Accesorios", "Patitas", "Pelota juguete interactiva", "Juguete para perro", 9800, null, "", false, "Pelota de caucho resistente con dispensador de premios.", { Diámetro: "7 cm" }, []],
    ["Accesorios", "Patitas", "Fuente bebedero 2 L", "Bebedero fuente", 32500, null, "Nuevo", false, "Fuente con filtro que mantiene el agua fresca y en movimiento.", { Capacidad: "2 L" }, []],
    ["Salud e higiene", "VetCare", "Pipeta antipulgas perro 10-20 kg", "Pipeta antipulgas", 11200, null, "", false, "Protección contra pulgas y garrapatas por 30 días.", { Peso: "10 a 20 kg", Duración: "30 días" }, []],
    ["Salud e higiene", "VetCare", "Vitaminas articulares 60 comprimidos", "Vitamina para perro", 21900, null, "", false, "Suplemento con glucosamina para perros mayores.", { Unidades: "60" }, []],
  ],
  faqs: [
    ["Envíos", "¿Hacen envíos en el día?", "Sí. En Córdoba capital, si pedís antes de las 14 h, te llega el mismo día. Después de esa hora, al día siguiente."],
    ["Envíos", "¿Cuánto cuesta el envío?", "Es gratis desde $40.000. Para compras menores cuesta $2.500 en Córdoba capital."],
    ["Suscripción", "¿Cómo funciona la suscripción mensual?", "Elegís tu alimento y cada cuánto lo necesitás. Te lo llevamos automáticamente con 10 % de descuento y lo podés pausar cuando quieras."],
    ["Alimentos", "¿Cuánto alimento tiene que comer mi perro?", "Depende del peso, la edad y la actividad. Como referencia, un perro adulto de 20 kg come entre 250 y 300 g por día de un alimento premium. Escribinos y te calculamos la porción."],
  ],
  posts: [
    {
      title: "Cuánto debe comer un perro según su peso", kind: "Guía",
      excerpt: "La tabla de porciones diarias para perros adultos, cachorros y mayores.",
      answer: "Un perro adulto come entre el 1,5 % y el 2 % de su peso por día en alimento premium: unos 150 g para 10 kg, 280 g para 20 kg y 450 g para 35 kg.",
      body: "## Porciones diarias de referencia\n\nTabla: Alimento premium, perro adulto con actividad normal\n| Peso del perro | Gramos por día |\n| --- | --- |\n| 5 kg | 90 a 110 g |\n| 10 kg | 150 a 180 g |\n| 20 kg | 260 a 300 g |\n| 35 kg | 420 a 480 g |\n\n## Ajustes\n\n- Cachorros: hasta el doble, repartido en 3 o 4 comidas.\n- Castrados o poco activos: 10 % menos.\n- Mayores de 8 años: alimento senior con menos calorías.\n\n> **Consejo** Dividí la ración en dos comidas y controlá el peso una vez por mes.",
      product_slugs: ["alimento-nutrican-adulto-15-kg", "alimento-nutrican-cachorro-3-kg"],
    },
  ],
}

// ---------------------------------------------------------------------------
async function seed({ store, categories, brands = [], products, faqs, posts }) {
  const { data: existing } = await sb.from("ecommerce_stores").select("id").eq("slug", store.slug).maybeSingle()
  const id = existing
    ? must(await sb.from("ecommerce_stores").update({ ...store, updated_at: new Date().toISOString() }).eq("id", existing.id).select("id").single()).id
    : must(await sb.from("ecommerce_stores").insert(store).select("id").single()).id
  for (const t of ["products", "categories", "brands", "faqs", "posts", "inquiries", "events"]) must(await sb.from(`ecommerce_${t}`).delete().eq("store_id", id).select("id"))

  const cats = must(await sb.from("ecommerce_categories").insert(categories.map((c, i) => ({ store_id: id, slug: slug(c.name), name: c.name, short_name: c.name, description: c.description, intro: c.intro ?? "", sort_order: i + 1 }))).select("id, name"))
  const catId = Object.fromEntries(cats.map((c) => [c.name, c.id]))
  const brs = brands.length ? must(await sb.from("ecommerce_brands").insert(brands.map(([name, description], i) => ({ store_id: id, slug: slug(name), name, description, sort_order: i + 1 }))).select("id, name")) : []
  const brandId = Object.fromEntries(brs.map((b) => [b.name, b.id]))

  const rows = products.map((p, i) => {
    const [cat, brand, name, type, price, compare, badge, featured, summary, sp, highlights] = brands.length ? p : [p[0], null, ...p.slice(1)]
    return {
      store_id: id, slug: slug(name), name, product_type: type, summary, description: "", specs: specs(sp), highlights, applications: [], images: [], videos: [],
      badge, price, compare_at_price: compare, currency: "ARS", price_note: "", show_price: true, stock_status: "in_stock", condition: "new",
      featured, active: true, sort_order: i + 1, category_id: catId[cat], brand_id: brand ? brandId[brand] : null, sku: `${store.slug.slice(0, 3).toUpperCase()}-${String(1001 + i)}`,
    }
  })
  const prods = must(await sb.from("ecommerce_products").insert(rows).select("id"))
  must(await sb.from("ecommerce_faqs").insert(faqs.map(([topic, question, answer], i) => ({ store_id: id, topic, question, answer, sort_order: i }))).select("id"))
  must(await sb.from("ecommerce_posts").insert(posts.map((p, i) => ({ store_id: id, slug: slug(p.title), published: true, published_at: daysAgo(20 + i * 17), updated_at: daysAgo(3 + i * 5), faqs: [], ...p }))).select("id"))

  // Actividad de los últimos 30 días para que el panel tenga números.
  const types = ["whatsapp_click", "whatsapp_click", "whatsapp_click", "phone_click", "generate_lead"]
  const events = Array.from({ length: 140 + Math.floor(Math.random() * 80) }, () => ({
    store_id: id, type: types[Math.floor(Math.random() * types.length)], product_id: prods[Math.floor(Math.random() * prods.length)].id,
    path: "/productos", created_at: daysAgo(Math.random() * 29),
  }))
  must(await sb.from("ecommerce_events").insert(events).select("id"))
  console.log(`✓ ${store.name}: ${cats.length} categorías · ${brs.length} marcas · ${prods.length} productos · ${faqs.length} preguntas · ${posts.length} guías`)
}

for (const s of [lumbre, andes, patitas]) await seed(s)

// Reyma conserva el estilo "afiche" para productos sin foto.
const { data: reyma } = await sb.from("ecommerce_stores").select("id, branding").eq("slug", "reyma").maybeSingle()
if (reyma) must(await sb.from("ecommerce_stores").update({ branding: { ...reyma.branding, placeholder: "poster" } }).eq("id", reyma.id).select("id"))
console.log(WA ? `WhatsApp de las demos: ${WA}` : "Ojo: DEMO_WHATSAPP vacío → las demos no muestran WhatsApp. Cargalo en .env.local y volvé a correr.")
