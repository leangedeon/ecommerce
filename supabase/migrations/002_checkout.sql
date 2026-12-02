-- =====================================================================
-- 002 · Carrito y Mercado Pago
-- Correr una vez en el SQL Editor de Supabase (es idempotente).
-- =====================================================================

-- Configuración de venta online que carga cada tienda desde su panel:
-- envíos, política para precios en USD, stock e instrucciones.
alter table ecommerce_stores add column if not exists checkout jsonb not null default '{}'::jsonb;

-- Credenciales de cobro de la tienda (Mercado Pago). El access token y el
-- secreto del webhook se guardan cifrados con ENCRYPTION_KEY.
alter table ecommerce_stores add column if not exists payments jsonb not null default '{}'::jsonb;

-- Pedidos: link privado para que el comprador vea su pedido sin cuenta, y
-- marca de si el stock ya se descontó (evita descontar dos veces).
alter table ecommerce_orders add column if not exists public_token text;
alter table ecommerce_orders add column if not exists stock_applied boolean not null default false;
create unique index if not exists ecommerce_orders_token_idx on ecommerce_orders (public_token);
create index if not exists ecommerce_orders_store_idx on ecommerce_orders (store_id, created_at desc);
create index if not exists ecommerce_orders_user_idx on ecommerce_orders (user_id, created_at desc);
create index if not exists ecommerce_order_items_order_idx on ecommerce_order_items (order_id);

-- Descuenta (p_take = true) o devuelve (false) el stock de un pedido.
-- Es atómico e idempotente: usa stock_applied para no aplicar dos veces.
-- Solo toca productos con cantidad cargada (stock_qty no nulo).
create or replace function ecommerce_order_stock(p_order uuid, p_take boolean)
returns void
language plpgsql
as $$
begin
  update ecommerce_orders set stock_applied = p_take, updated_at = now()
  where id = p_order and stock_applied = not p_take;
  if not found then
    return;
  end if;

  update ecommerce_products p
  set stock_qty = case when p_take then greatest(p.stock_qty - i.qty, 0) else p.stock_qty + i.qty end,
      stock_status = case
        when p_take and p.stock_qty - i.qty <= 0 then 'out_of_stock'
        when not p_take and p.stock_status = 'out_of_stock' and p.stock_qty + i.qty > 0 then 'in_stock'
        else p.stock_status
      end,
      updated_at = now()
  from (
    select product_id, sum(quantity)::int as qty
    from ecommerce_order_items
    where order_id = p_order and product_id is not null
    group by product_id
  ) i
  where p.id = i.product_id and p.stock_qty is not null;
end;
$$;

-- Solo el servidor (service role) puede llamarla.
revoke all on function ecommerce_order_stock(uuid, boolean) from public;
revoke all on function ecommerce_order_stock(uuid, boolean) from anon, authenticated;
grant execute on function ecommerce_order_stock(uuid, boolean) to service_role;
