create sequence if not exists public.order_number_seq;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  order_number text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_phone_normalized text not null,
  customer_city text not null,
  delivery_address text not null,
  payment_method text not null
    check (payment_method in ('Cash on Delivery', 'JazzCash', 'Easypaisa')),
  instructions text not null default '',
  subtotal numeric(10, 2) not null check (subtotal > 0),
  shipping numeric(10, 2) not null check (shipping >= 0),
  total numeric(10, 2) not null check (total = subtotal + shipping),
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled')),
  inventory_reserved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders
  add column if not exists whatsapp_opt_in boolean not null default false,
  add column if not exists whatsapp_opt_in_at timestamptz,
  add column if not exists whatsapp_confirmation_started_at timestamptz,
  add column if not exists whatsapp_confirmation_sent_at timestamptz,
  add column if not exists whatsapp_confirmation_error text,
  add column if not exists inventory_reserved boolean not null default false;

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  image_url text,
  quantity integer not null check (quantity between 1 and 99),
  unit_price numeric(10, 2) not null check (unit_price > 0),
  line_total numeric(10, 2) not null check (line_total = unit_price * quantity)
);

create index if not exists orders_created_at_idx
  on public.orders (created_at desc);
create index if not exists orders_phone_created_at_idx
  on public.orders (customer_phone_normalized, created_at desc);
create index if not exists order_items_order_id_idx
  on public.order_items (order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

revoke all on public.orders from anon, authenticated;
revoke all on public.order_items from anon, authenticated;
grant select on public.orders to authenticated;
grant update (status) on public.orders to authenticated;
grant select on public.order_items to authenticated;

drop policy if exists "Admins can read orders" on public.orders;
create policy "Admins can read orders"
  on public.orders
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_users
      where admin_users.user_id = (select auth.uid())
        and admin_users.role in ('Owner', 'Admin', 'Product Manager')
    )
  );

drop policy if exists "Admins can update order status" on public.orders;
create policy "Admins can update order status"
  on public.orders
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.admin_users
      where admin_users.user_id = (select auth.uid())
        and admin_users.role in ('Owner', 'Admin', 'Product Manager')
    )
  )
  with check (
    exists (
      select 1
      from public.admin_users
      where admin_users.user_id = (select auth.uid())
        and admin_users.role in ('Owner', 'Admin', 'Product Manager')
    )
  );

drop policy if exists "Admins can read order items" on public.order_items;
create policy "Admins can read order items"
  on public.order_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and exists (
          select 1
          from public.admin_users
          where admin_users.user_id = (select auth.uid())
            and admin_users.role in ('Owner', 'Admin', 'Product Manager')
        )
    )
  );

create or replace function public.set_order_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at
  before update on public.orders
  for each row
  execute function public.set_order_updated_at();

create or replace function public.handle_order_inventory_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status = 'cancelled' and new.status <> 'cancelled' then
    raise exception 'A cancelled order cannot be reopened.';
  end if;

  if old.inventory_reserved and new.status = 'cancelled' then
    if old.status in ('new', 'confirmed', 'preparing') then
      update public.products
        set stock_quantity = public.products.stock_quantity + public.order_items.quantity
        from public.order_items
        where public.order_items.order_id = new.id
          and public.order_items.product_id = public.products.id;
    end if;
    update public.orders
      set inventory_reserved = false
      where id = new.id;
  elsif old.inventory_reserved and new.status in ('shipped', 'delivered') then
    update public.orders
      set inventory_reserved = false
      where id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists orders_inventory_status on public.orders;
create trigger orders_inventory_status
  after update of status on public.orders
  for each row
  when (old.status is distinct from new.status)
  execute function public.handle_order_inventory_status();

create or replace function public.create_customer_order(
  p_request_id uuid,
  p_customer jsonb,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_order public.orders%rowtype;
  new_order public.orders%rowtype;
  product_row record;
  item jsonb;
  line_items jsonb := '[]'::jsonb;
  seen_product_ids uuid[] := '{}';
  product_id uuid;
  item_quantity integer;
  item_price numeric(10, 2);
  item_line_total numeric(10, 2);
  order_subtotal numeric(10, 2) := 0;
  order_shipping numeric(10, 2);
  phone_digits text;
  full_name text;
  city text;
  address text;
  payment text;
  notes text;
  whatsapp_opt_in boolean;
begin
  if p_request_id is null then
    raise exception 'Order request is missing. Please try again.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_request_id::text, 0)
  );

  select *
    into existing_order
    from public.orders
    where request_id = p_request_id;

  if found then
    return jsonb_build_object(
      'id', existing_order.id,
      'order_number', existing_order.order_number,
      'subtotal', existing_order.subtotal,
      'shipping', existing_order.shipping,
      'total', existing_order.total,
      'status', existing_order.status,
      'created_at', existing_order.created_at,
      'items', coalesce((
        select jsonb_agg(jsonb_build_object(
          'product_id', order_items.product_id,
          'product_name', order_items.product_name,
          'image_url', order_items.image_url,
          'quantity', order_items.quantity,
          'unit_price', order_items.unit_price,
          'line_total', order_items.line_total
        ))
        from public.order_items
        where order_items.order_id = existing_order.id
      ), '[]'::jsonb)
    );
  end if;

  if jsonb_typeof(p_customer) is distinct from 'object'
    or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Order details are invalid. Please check your cart and try again.';
  end if;

  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 50 then
    raise exception 'Order details are invalid. Please check your cart and try again.';
  end if;

  full_name := nullif(pg_catalog.btrim(p_customer ->> 'fullName'), '');
  phone_digits := pg_catalog.regexp_replace(
    coalesce(p_customer ->> 'whatsapp', ''),
    '[^0-9]',
    '',
    'g'
  );
  city := nullif(pg_catalog.btrim(p_customer ->> 'city'), '');
  address := nullif(pg_catalog.btrim(p_customer ->> 'address'), '');
  payment := p_customer ->> 'paymentMethod';
  notes := coalesce(pg_catalog.btrim(p_customer ->> 'instructions'), '');
  whatsapp_opt_in := p_customer ->> 'whatsappUpdatesConsent' = 'true';

  if full_name is null or pg_catalog.char_length(full_name) > 100
    or pg_catalog.char_length(phone_digits) not between 10 and 15
    or city is null or pg_catalog.char_length(city) > 100
    or address is null or pg_catalog.char_length(address) > 2000
    or pg_catalog.char_length(notes) > 1000
    or payment is null
    or payment not in ('Cash on Delivery', 'JazzCash', 'Easypaisa')
    or not whatsapp_opt_in then
    raise exception 'Customer details are invalid or WhatsApp order updates were not accepted. Please review the form and try again.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(phone_digits, 1)
  );

  if exists (
    select 1
    from public.orders
    where customer_phone_normalized = phone_digits
      and created_at > now() - interval '1 minute'
  ) then
    raise exception 'An order was just submitted from this number. Please wait a minute or contact us on WhatsApp.';
  end if;

  for item in select value from jsonb_array_elements(p_items) as rows(value)
  loop
    if coalesce(item ->> 'productId', '') !~*
     '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or coalesce(item ->> 'quantity', '') !~ '^[1-9][0-9]{0,1}$' then
      raise exception 'A product or quantity in your cart is invalid.';
    end if;

    product_id := (item ->> 'productId')::uuid;
    item_quantity := (item ->> 'quantity')::integer;

    if product_id = any(seen_product_ids) then
      raise exception 'Your cart contains a duplicate product. Please review it and try again.';
    end if;
    seen_product_ids := array_append(seen_product_ids, product_id);

    select
      products.id,
      products.name,
      products.image_url,
      coalesce(products.sale_price, products.price)::numeric(10, 2) as price,
      products.stock_quantity
      into product_row
      from public.products
      where products.id = product_id
        and products.is_active
        and products.is_published
      for update;

    if not found then
      raise exception 'A product in your cart is no longer available. Please refresh your cart.';
    end if;
    if product_row.stock_quantity < item_quantity then
      raise exception 'Only % units of % are available. Update your cart and try again.',
        product_row.stock_quantity,
        product_row.name;
    end if;

    update public.products
      set stock_quantity = public.products.stock_quantity - item_quantity
      where public.products.id = product_id;

    item_price := product_row.price;
    item_line_total := item_price * item_quantity;
    order_subtotal := order_subtotal + item_line_total;
    line_items := line_items || jsonb_build_array(jsonb_build_object(
      'product_id', product_row.id,
      'product_name', product_row.name,
      'image_url', product_row.image_url,
      'quantity', item_quantity,
      'unit_price', item_price,
      'line_total', item_line_total
    ));
  end loop;

  order_shipping := case when order_subtotal >= 5000 then 0 else 350 end;

  insert into public.orders (
    request_id,
    order_number,
    customer_name,
    customer_phone,
    customer_phone_normalized,
    customer_city,
    delivery_address,
    payment_method,
    instructions,
    inventory_reserved,
    whatsapp_opt_in,
    whatsapp_opt_in_at,
    subtotal,
    shipping,
    total
  )
  values (
    p_request_id,
    'CB-' || pg_catalog.lpad(nextval('public.order_number_seq')::text, 7, '0'),
    full_name,
    pg_catalog.btrim(p_customer ->> 'whatsapp'),
    phone_digits,
    city,
    address,
    payment,
    notes,
    true,
    whatsapp_opt_in,
    case when whatsapp_opt_in then now() else null end,
    order_subtotal,
    order_shipping,
    order_subtotal + order_shipping
  )
  returning * into new_order;

  insert into public.order_items (
    order_id,
    product_id,
    product_name,
    image_url,
    quantity,
    unit_price,
    line_total
  )
  select
    new_order.id,
    item_rows.product_id,
    item_rows.product_name,
    item_rows.image_url,
    item_rows.quantity,
    item_rows.unit_price,
    item_rows.line_total
  from jsonb_to_recordset(line_items) as item_rows(
    product_id uuid,
    product_name text,
    image_url text,
    quantity integer,
    unit_price numeric(10, 2),
    line_total numeric(10, 2)
  );

  return jsonb_build_object(
    'id', new_order.id,
    'order_number', new_order.order_number,
    'subtotal', new_order.subtotal,
    'shipping', new_order.shipping,
    'total', new_order.total,
    'status', new_order.status,
    'created_at', new_order.created_at,
    'items', line_items
  );
end;
$$;

revoke all on function public.create_customer_order(uuid, jsonb, jsonb) from public;
grant execute on function public.create_customer_order(uuid, jsonb, jsonb) to anon, authenticated;

create or replace function public.cancel_customer_order(p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_order public.orders%rowtype;
begin
  if p_request_id is null then
    raise exception 'Order cancellation request is invalid.';
  end if;

  select *
    into target_order
    from public.orders
    where request_id = p_request_id
    for update;

  if not found then
    raise exception 'Order not found. Refresh the page and try again.';
  end if;

  if target_order.status = 'cancelled' then
    return jsonb_build_object(
      'order_number', target_order.order_number,
      'status', target_order.status
    );
  end if;

  if target_order.status <> 'new' then
    raise exception 'This order can no longer be cancelled online. Contact our team for help.';
  end if;

  update public.orders
    set status = 'cancelled'
    where id = target_order.id;

  return jsonb_build_object(
    'order_number', target_order.order_number,
    'status', 'cancelled'
  );
end;
$$;

revoke all on function public.cancel_customer_order(uuid) from public;
grant execute on function public.cancel_customer_order(uuid) to anon, authenticated;

create or replace function public.get_customer_order_status(p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_order public.orders%rowtype;
begin
  if p_request_id is null then
    raise exception 'Order status request is invalid.';
  end if;

  select *
    into target_order
    from public.orders
    where request_id = p_request_id;

  if not found then
    raise exception 'Order not found. Refresh the page and try again.';
  end if;

  return jsonb_build_object(
    'order_number', target_order.order_number,
    'status', target_order.status
  );
end;
$$;

revoke all on function public.get_customer_order_status(uuid) from public;
grant execute on function public.get_customer_order_status(uuid) to anon, authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'orders'
    ) then
    execute 'alter publication supabase_realtime add table public.orders';
  end if;
end;
$$;
