-- =====================================================================
-- 003 · Alta autogestionada y cobro del plan (suscripción de Mercado Pago)
-- Correr una vez en el SQL Editor de Supabase (es idempotente).
--
-- Las tiendas que ya existían quedan como 'exempt' (sin cobro automático):
-- no cambia nada para ellas. Las que se crean desde /registro arrancan en
-- 'pending' y solo se habilitan cuando Mercado Pago confirma el débito.
-- =====================================================================

-- exempt    : la maneja el superadmin a mano, nunca se bloquea por pago.
-- pending   : se registró y todavía no pagó.
-- active    : suscripción al día.
-- past_due  : venció el período pagado (se bloquea pasados los días de gracia).
-- cancelled : el dueño canceló; sigue activa hasta paid_until.
alter table ecommerce_stores add column if not exists billing_status text not null default 'exempt';
alter table ecommerce_stores drop constraint if exists ecommerce_stores_billing_status_check;
alter table ecommerce_stores add constraint ecommerce_stores_billing_status_check
  check (billing_status in ('exempt','pending','active','past_due','cancelled'));

-- Hasta cuándo está pago el plan. La tienda se bloquea pasados unos días de gracia.
alter table ecommerce_stores add column if not exists paid_until timestamptz;

-- Dueño (quien se registró). Entra a /cuenta en el dominio de la plataforma.
alter table ecommerce_stores add column if not exists owner_user_id uuid references ecommerce_users(id) on delete set null;

-- Suscripción de Mercado Pago: { preapprovalId, status, pendingPreapprovalId,
-- pendingPlan, lastSyncAt, lastChargeAt, failedNotifiedAt, history[] }
alter table ecommerce_stores add column if not exists billing jsonb not null default '{}'::jsonb;

create index if not exists ecommerce_stores_billing_idx on ecommerce_stores (billing_status, paid_until);
create index if not exists ecommerce_stores_owner_idx on ecommerce_stores (owner_user_id);
