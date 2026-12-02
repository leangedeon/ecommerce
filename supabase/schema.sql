-- =====================================================================
-- Plataforma ecommerce multi-cliente · esquema inicial
-- Todas las tablas llevan el prefijo ecommerce_ para convivir con las
-- tablas de otros proyectos en la misma base.
-- Correr una sola vez en el SQL Editor de Supabase. Es idempotente.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tiendas (clientes de la plataforma)
-- ---------------------------------------------------------------------
create table if not exists ecommerce_stores (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,               -- subdominio: {slug}.STORE_ROOT_DOMAIN
  name          text not null,
  legal_name    text not null default '',
  custom_domain text unique,                        -- dominio propio (sin www)
  status        text not null default 'draft' check (status in ('draft','active','suspended')),
  sales_mode    text not null default 'catalog' check (sales_mode in ('catalog','cart','mercadopago')),
  modules       jsonb not null default '{}'::jsonb, -- módulos habilitados (comparador, financiación, guías…)
  branding      jsonb not null default '{}'::jsonb, -- logo, colores, tipografía
  contact       jsonb not null default '{}'::jsonb, -- WhatsApp, teléfono, dirección, redes, CUIT
  seo           jsonb not null default '{}'::jsonb, -- título, descripción, verificaciones, analytics
  content       jsonb not null default '{}'::jsonb, -- textos de la home, empresa, CTA
  mail          jsonb not null default '{}'::jsonb, -- cuenta de Gmail (la clave va cifrada)
  plan          text not null default '',
  notes         text not null default '',           -- notas internas del superadmin
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Usuarios: superadmin (store_id null), admin de tienda y compradores.
-- Sin Supabase Auth: la clave se guarda con bcrypt.
-- ---------------------------------------------------------------------
create table if not exists ecommerce_users (
  id            uuid primary key default gen_random_uuid(),
  store_id      uuid references ecommerce_stores(id) on delete cascade,
  role          text not null check (role in ('superadmin','store_admin','customer')),
  email         text not null,
  password_hash text not null,
  name          text not null default '',
  phone         text not null default '',
  active        boolean not null default true,
  last_login_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint ecommerce_users_superadmin_no_store check ((role = 'superadmin') = (store_id is null))
);
create unique index if not exists ecommerce_users_email_uq
  on ecommerce_users (coalesce(store_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(email));

create table if not exists ecommerce_password_resets (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references ecommerce_users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at    timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Catálogo
-- ---------------------------------------------------------------------
create table if not exists ecommerce_categories (
  id              uuid primary key default gen_random_uuid(),
  store_id        uuid not null references ecommerce_stores(id) on delete cascade,
  parent_id       uuid references ecommerce_categories(id) on delete set null,
  slug            text not null,
  name            text not null,
  short_name      text not null default '',
  description     text not null default '',
  intro           text not null default '',
  image_url       text not null default '',
  seo_title       text not null default '',
  seo_description text not null default '',
  faqs            jsonb not null default '[]'::jsonb,
  sort_order      int not null default 0,
  active          boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (store_id, slug)
);

create table if not exists ecommerce_brands (
  id          uuid primary key default gen_random_uuid(),
  store_id    uuid not null references ecommerce_stores(id) on delete cascade,
  slug        text not null,
  name        text not null,
  description text not null default '',
  logo_url    text not null default '',
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (store_id, slug)
);

create table if not exists ecommerce_products (
  id               uuid primary key default gen_random_uuid(),
  store_id         uuid not null references ecommerce_stores(id) on delete cascade,
  category_id      uuid references ecommerce_categories(id) on delete set null,
  brand_id         uuid references ecommerce_brands(id) on delete set null,
  slug             text not null,
  name             text not null,
  model            text not null default '',
  sku              text not null default '',
  product_type     text not null default '',        -- "Cargadora frontal", "Remera", etc.
  summary          text not null default '',
  description      text not null default '',
  specs            jsonb not null default '[]'::jsonb, -- [{label, value}]
  highlights       jsonb not null default '[]'::jsonb, -- ["Entrega inmediata", …]
  applications     jsonb not null default '[]'::jsonb, -- etiquetas de uso
  images           jsonb not null default '[]'::jsonb, -- [{src, alt, width, height}]
  videos           jsonb not null default '[]'::jsonb, -- [{youtubeId, title, uploadDate}]
  badge            text not null default '',
  price            numeric(14,2),
  compare_at_price numeric(14,2),
  currency         text not null default 'ARS' check (currency in ('ARS','USD')),
  price_note       text not null default '',          -- "+ IVA", "precio de referencia"
  show_price       boolean not null default true,
  stock_status     text not null default 'in_stock' check (stock_status in ('in_stock','out_of_stock','preorder','backorder')),
  stock_qty        int,
  condition        text not null default 'new' check (condition in ('new','used','refurbished')),
  featured         boolean not null default false,
  active           boolean not null default true,
  seo_title        text not null default '',
  seo_description  text not null default '',
  sort_order       int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (store_id, slug)
);
create index if not exists ecommerce_products_store_idx on ecommerce_products (store_id, active, sort_order);
create index if not exists ecommerce_products_category_idx on ecommerce_products (category_id);

-- ---------------------------------------------------------------------
-- Contenido
-- ---------------------------------------------------------------------
create table if not exists ecommerce_faqs (
  id          uuid primary key default gen_random_uuid(),
  store_id    uuid not null references ecommerce_stores(id) on delete cascade,
  question    text not null,
  answer      text not null,
  topic       text not null default '',
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists ecommerce_posts (
  id              uuid primary key default gen_random_uuid(),
  store_id        uuid not null references ecommerce_stores(id) on delete cascade,
  slug            text not null,
  title           text not null,
  kind            text not null default 'Guía',
  excerpt         text not null default '',
  answer          text not null default '',          -- respuesta corta para buscadores e IA
  body            text not null default '',          -- markdown simple (##, ###, -, 1.)
  cover_url       text not null default '',
  product_slugs   jsonb not null default '[]'::jsonb,
  faqs            jsonb not null default '[]'::jsonb,
  seo_title       text not null default '',
  seo_description text not null default '',
  published       boolean not null default true,
  published_at    timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (store_id, slug)
);

-- ---------------------------------------------------------------------
-- Consultas, pedidos, favoritos y eventos
-- ---------------------------------------------------------------------
create table if not exists ecommerce_inquiries (
  id          uuid primary key default gen_random_uuid(),
  store_id    uuid not null references ecommerce_stores(id) on delete cascade,
  user_id     uuid references ecommerce_users(id) on delete set null,
  product_id  uuid references ecommerce_products(id) on delete set null,
  name        text not null default '',
  email       text not null default '',
  phone       text not null default '',
  company     text not null default '',
  subject     text not null default '',
  message     text not null default '',
  source      text not null default 'form',          -- form | product | account
  status      text not null default 'new' check (status in ('new','in_progress','answered','closed','spam')),
  notes       text not null default '',
  meta        jsonb not null default '{}'::jsonb,    -- utm, página de origen
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists ecommerce_inquiries_store_idx on ecommerce_inquiries (store_id, created_at desc);

create table if not exists ecommerce_orders (
  id              uuid primary key default gen_random_uuid(),
  store_id        uuid not null references ecommerce_stores(id) on delete cascade,
  user_id         uuid references ecommerce_users(id) on delete set null,
  number          int not null,
  status          text not null default 'pending' check (status in ('pending','confirmed','paid','shipped','delivered','cancelled')),
  channel         text not null default 'web',       -- web | whatsapp | mercadopago
  customer        jsonb not null default '{}'::jsonb,
  shipping        jsonb not null default '{}'::jsonb,
  currency        text not null default 'ARS',
  subtotal        numeric(14,2) not null default 0,
  shipping_cost   numeric(14,2) not null default 0,
  total           numeric(14,2) not null default 0,
  payment         jsonb not null default '{}'::jsonb,
  notes           text not null default '',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (store_id, number)
);

create table if not exists ecommerce_order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references ecommerce_orders(id) on delete cascade,
  product_id  uuid references ecommerce_products(id) on delete set null,
  name        text not null,
  sku         text not null default '',
  unit_price  numeric(14,2) not null default 0,
  quantity    int not null default 1,
  total       numeric(14,2) not null default 0
);

create table if not exists ecommerce_favorites (
  user_id    uuid not null references ecommerce_users(id) on delete cascade,
  product_id uuid not null references ecommerce_products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- Clics en WhatsApp, llamadas, etc. Alimentan el tablero de cada tienda.
create table if not exists ecommerce_events (
  id          bigint generated always as identity primary key,
  store_id    uuid not null references ecommerce_stores(id) on delete cascade,
  type        text not null,
  product_id  uuid references ecommerce_products(id) on delete set null,
  path        text not null default '',
  meta        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists ecommerce_events_store_idx on ecommerce_events (store_id, created_at desc);

-- ---------------------------------------------------------------------
-- Seguridad: el sitio accede solo desde el servidor con la service_role.
-- RLS activado sin políticas = la clave anon no puede leer ni escribir.
-- ---------------------------------------------------------------------
alter table ecommerce_stores          enable row level security;
alter table ecommerce_users           enable row level security;
alter table ecommerce_password_resets enable row level security;
alter table ecommerce_categories      enable row level security;
alter table ecommerce_brands          enable row level security;
alter table ecommerce_products        enable row level security;
alter table ecommerce_faqs            enable row level security;
alter table ecommerce_posts           enable row level security;
alter table ecommerce_inquiries       enable row level security;
alter table ecommerce_orders          enable row level security;
alter table ecommerce_order_items     enable row level security;
alter table ecommerce_favorites       enable row level security;
alter table ecommerce_events          enable row level security;
