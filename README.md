# Plataforma de tiendas (multi-cliente)

Un solo deploy de Next.js sirve los sitios de todos los clientes. Cada tienda se reconoce por su dominio
(`reyma.com.ar`) o por su subdominio (`reyma.STORE_ROOT_DOMAIN`), y tiene su propia marca, colores, logo, contacto,
WhatsApp, SEO, cuenta de Gmail y módulos. La base es el sitio que hicimos para Reyma.

Stack: Next.js 16 (App Router) · Tailwind 4 · Supabase (solo como base de datos, tablas `ecommerce_*`) · NodeMailer con Gmail · Cloudflare R2 para imágenes.

## Puesta en marcha

1. **Base de datos**: corré `supabase/schema.sql` y después `supabase/migrations/002_checkout.sql` y `003_billing.sql` en el SQL Editor de Supabase (proyecto de Gerardfil). Son idempotentes.
2. Verificá: `npm run db:check`
3. **Tu usuario superadmin**:
   ```bash
   npm run create-superadmin -- tu@email.com "una-clave-segura" "Tu nombre"
   ```
4. **Reyma como primera tienda** (lee el contenido de `../reyma/content`):
   ```bash
   npm run seed:reyma
   ```
5. `npm run dev` y abrí:
   - Superadmin: http://localhost:3000/superadmin
   - Sitio de Reyma: http://reyma.localhost:3000
   - Panel de Reyma: http://reyma.localhost:3000/admin (o "Entrar al panel" desde el superadmin)

## Cómo está armado

| Qué | Dónde |
|---|---|
| Resolución por dominio | `proxy.ts` reescribe `dominio/ruta` a `/[host]/ruta` |
| Sitio de cada tienda | `app/(store)/[host]/(site)/…` (ISR, se invalida al guardar) |
| Panel del cliente | `app/(store)/[host]/admin/…` → `/admin` en el dominio de la tienda |
| Superadmin | `app/(platform)/superadmin/…` → solo en `PLATFORM_HOSTS` |
| Tema (colores, tipografía) | `lib/theme.ts` arma variables CSS desde 5 colores, con contraste automático |
| Valores por defecto de una tienda | `lib/defaults.ts` |
| SEO dinámico | `lib/seo.ts` (metadata + JSON-LD), `sitemap.xml`, `robots.txt`, `llms.txt`, OG e íconos por tienda |
| Login | Tabla `ecommerce_users` con bcrypt + JWT en cookie httpOnly (`lib/session.ts`, `lib/auth.ts`) |
| Emails | `lib/mailer.ts`: Gmail de cada tienda (clave de aplicación cifrada con `ENCRYPTION_KEY`) |
| Imágenes | `lib/r2.ts`: se redimensionan y pasan a WebP antes de subir |

### Usuarios

- **Superadmin** (`store_id` null): configura todo desde `/superadmin` y puede entrar al panel de cualquier tienda.
- **Admin de tienda**: productos, categorías, marcas, consultas, pedidos, clientes, preguntas y guías. No toca la marca.
- **Comprador**: registro, login, favoritos e historial de consultas.

### Modos de venta

`catalog` (catálogo + WhatsApp) está listo. `cart` y `mercadopago` ya existen en la base y en el superadmin
(se ven como "Próximamente") para habilitarlos por cliente cuando estén desarrollados.

## Venta online (carrito y Mercado Pago)

- El superadmin elige el **modo de venta** de cada tienda (Módulos y venta): catálogo + WhatsApp, carrito + pedido, o carrito + Mercado Pago.
- La tienda configura desde su panel, en **Cobros y envíos** (`/admin/ventas`):
  - opciones de entrega con precio, o envío "a coordinar", y envío gratis desde un monto;
  - productos en USD: quedan para consultar, o se venden en pesos con su cotización;
  - control de stock (se descuenta al confirmar o pagar y vuelve al cancelar);
  - **sus propias credenciales de Mercado Pago** (access token cifrado con `ENCRYPTION_KEY`, verificado contra la API al guardar).
- Mercado Pago usa Checkout Pro. El pago se verifica contra la API al volver al sitio y por webhook (`/api/payments/mercadopago/webhook`, que se configura solo en cada pago). En local no hay webhook ni vuelta automática porque Mercado Pago exige https.
- Los precios siempre se recalculan en el servidor; el carrito del navegador solo muestra.

## Alta autogestionada y cobro del plan

La raíz del host de la plataforma (`/`) es la **landing comercial** (`app/(platform)/page.tsx`). El circuito completo:

1. **`/registro`**: la persona elige nombre, subdominio (se valida en vivo) y plan. Se crea la tienda en borrador con
   `billing_status = pending`, su usuario dueño (`stores.owner_user_id`) y una sesión `ec_owner` en la plataforma.
2. **Mercado Pago**: se crea una suscripción (preapproval, débito mensual) con la cuenta de la plataforma, la misma de
   agendai (`MP_ACCESS_TOKEN`). La `external_reference` es `tienda:<storeId>:<plan>`, así el webhook de mensajito la ignora.
3. **`/cuenta`**: al volver se sincroniza con la API. Si quedó autorizada, la tienda pasa a `active`, se publica y el dueño
   entra a su panel con un clic (token de 60 s, `/api/staff/handoff`). Desde ahí también cambia de plan o cancela.
4. **Panel de la tienda → Mi tienda**: el dueño configura marca, contacto, portada y SEO (solo tiendas autogestionadas).
5. **Bloqueo**: si `paid_until` venció hace más de 3 días (`lib/billing-rules.ts`), el sitio y el panel redirigen a
   `/tienda-pausada` y las APIs de la tienda no responden. No se borra nada; al pagar vuelve sola.

Sincronización (`lib/billing.ts → syncStoreBilling`): al volver del checkout, al abrir `/cuenta`, por cron diario
(`/api/cron/billing`, ver `vercel.json`, requiere `CRON_SECRET`) y, opcionalmente, por webhook (`/api/billing/webhook`).

Las tiendas que ya existían quedan `exempt` (sin cobro automático). Desde el superadmin, en cada tienda, la tarjeta
**Cobro del plan** permite eximir, exigir pago, marcar un pago manual o sincronizar con Mercado Pago.

El dominio propio sigue siendo manual: se agrega en el hosting y en la pestaña General de la tienda.

Variables: `MP_ACCESS_TOKEN`, `MP_TEST_MODE` (+ `MP_ACCESS_TOKEN_TEST` y `MP_TEST_PAYER_EMAIL` para probar),
`MP_WEBHOOK_SECRET`, `CRON_SECRET`, `APP_URL` (https en producción: Mercado Pago no acepta otra vuelta) y, opcionales,
`PLATFORM_GMAIL_USER` / `PLATFORM_GMAIL_APP_PASSWORD`, `NEXT_PUBLIC_PLATFORM_WHATSAPP`, `NEXT_PUBLIC_PLATFORM_EMAIL`.
Migración: `supabase/migrations/003_billing.sql`.

## Producción

- `PLATFORM_HOSTS`: host de la plataforma: landing, registro, `/cuenta` y `/superadmin` (ej. `tudominio.com`).
- `STORE_ROOT_DOMAIN`: dominio para los subdominios de las tiendas (ej. `tiendas.tudominio.com`, con DNS wildcard).
  Sin dominio propio: `-multitiendas.vercel.app` (con guion adelante) da `patitas-multitiendas.vercel.app`; cada dirección se agrega a mano en Vercel.
- Cada dominio propio de cliente se agrega en el hosting (Vercel: Domains) y se carga en la pestaña General de la tienda.
- `JWT_SECRET` y `ENCRYPTION_KEY` son propios de esta plataforma. Si cambia `ENCRYPTION_KEY` hay que volver a cargar las claves de Gmail.

## Notificaciones push (OneSignal)

Incluidas en los planes **Premium** y **Enterprise** (`push` en `lib/plans.ts`).

- La home de la tienda muestra un cartel para suscribirse (`components/store/push-banner.tsx`).
  Cada suscriptor queda con el tag `store_id`.
- El panel tiene **Notificaciones** (`/admin/notificaciones`) para enviar a los suscriptos de esa tienda.
- `public/OneSignalSDKWorker.js` se sirve en la raíz de cada dominio (el proxy no lo reescribe).

Cada tienda usa **su propia app de OneSignal** (una app admite un solo dominio; pueden estar todas en la misma cuenta).
Se carga en el superadmin → tienda → pestaña **Notificaciones** (App ID + API key, la key se guarda cifrada en
`ecommerce_stores.push`). Requiere la migración `supabase/migrations/004_push.sql`.

`NEXT_PUBLIC_ONESIGNAL_APP_ID` y `ONESIGNAL_REST_API_KEY` quedan como respaldo para las tiendas sin app propia
(solo funciona en el dominio configurado en esa app). Sin App ID no aparece ni el cartel ni el menú.

