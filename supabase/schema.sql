create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Admins can read their own membership"
  on public.admin_users;
create policy "Admins can read their own membership"
  on public.admin_users
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price > 0),
  sale_price numeric(10, 2),
  category text not null,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  is_published boolean not null default false,
  image_url text not null,
  image_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_sale_price_valid
    check (sale_price is null or (sale_price > 0 and sale_price < price))
);

create or replace function public.set_product_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at
  before update on public.products
  for each row
  execute function public.set_product_updated_at();

alter table public.products enable row level security;
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

drop policy if exists "Public can read active published products"
  on public.products;
create policy "Public can read active published products"
  on public.products
  for select
  to anon, authenticated
  using (is_active and is_published);

drop policy if exists "Admins can manage products"
  on public.products;
create policy "Admins can manage products"
  on public.products
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

insert into public.products (
  slug,
  name,
  description,
  price,
  category,
  stock_quantity,
  is_featured,
  is_active,
  is_published,
  image_url
) values
  (
    'lavender-dream',
    'Lavender Dream',
    'Soft lavender fragrance for peaceful evenings.',
    499,
    'Candles',
    0,
    true,
    true,
    true,
    '/images/featured-rose.jpg'
  ),
  (
    'vanilla-bliss',
    'Vanilla Bliss',
    'Sweet and warm vanilla fragrance for cozy moments.',
    449,
    'Candles',
    0,
    true,
    true,
    true,
    '/images/featured-velvet.jpg'
  ),
  (
    'rose-garden',
    'Rose Garden',
    'Beautiful rose fragrance for special occasions.',
    549,
    'Candles',
    0,
    true,
    true,
    true,
    '/images/insta-4.jpg'
  )
on conflict (slug) do nothing;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
) values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can read product images"
  on storage.objects;
create policy "Anyone can read product images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images"
  on storage.objects;
create policy "Admins can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can replace product images"
  on storage.objects;
create policy "Admins can replace product images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'product-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can delete product images"
  on storage.objects;
create policy "Admins can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and (select public.is_admin())
  );
