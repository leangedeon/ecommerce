-- =====================================================================
-- 005 · Reporte diario por email y contador de visitas
-- Correr una vez en el SQL Editor de Supabase (es idempotente).
--
-- reports: { daily: bool, recipients: "a@x.com; b@y.com", lastSentDay: "2026-12-10" }
-- El reporte sale con la cuenta de Gmail de la tienda (columna mail).
--
-- ecommerce_page_views: una fila por tienda, día (hora de Argentina) y página.
-- views = páginas vistas; visits = visitas que empezaron en esa página.
-- =====================================================================
alter table ecommerce_stores add column if not exists reports jsonb not null default '{}'::jsonb;

create table if not exists ecommerce_page_views (
  store_id uuid not null references ecommerce_stores(id) on delete cascade,
  day      date not null,
  path     text not null,
  views    int not null default 0,
  visits   int not null default 0,
  primary key (store_id, day, path)
);
alter table ecommerce_page_views enable row level security;

-- Suma una vista (y una visita si es la primera página de la sesión) de forma atómica.
create or replace function ecommerce_track_view(p_store uuid, p_path text, p_visit boolean)
returns void language sql as $$
  insert into ecommerce_page_views (store_id, day, path, views, visits)
  values (p_store, (now() at time zone 'America/Argentina/Buenos_Aires')::date, left(p_path, 200), 1, case when p_visit then 1 else 0 end)
  on conflict (store_id, day, path) do update
    set views = ecommerce_page_views.views + 1,
        visits = ecommerce_page_views.visits + excluded.visits;
$$;
revoke all on function ecommerce_track_view(uuid, text, boolean) from public, anon, authenticated;
