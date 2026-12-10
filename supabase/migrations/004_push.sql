-- =====================================================================
-- 004 · Notificaciones push por tienda (OneSignal)
-- Correr una vez en el SQL Editor de Supabase (es idempotente).
--
-- Cada tienda Premium/Enterprise tiene su propia app de OneSignal (una app
-- por dominio): { appId, apiKeyEnc }. La API key va cifrada con ENCRYPTION_KEY.
-- =====================================================================
alter table ecommerce_stores add column if not exists push jsonb not null default '{}'::jsonb;
