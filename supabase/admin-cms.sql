alter table public.admin_users
  add column if not exists role text not null default 'Owner';

alter table public.admin_users
  drop constraint if exists admin_users_role_check;

alter table public.admin_users
  add constraint admin_users_role_check
  check (role in ('Owner', 'Admin', 'Editor', 'Product Manager'));

create or replace function public.has_admin_role(allowed_roles text[])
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
      and role = any (allowed_roles)
  );
$$;

revoke all on function public.has_admin_role(text[]) from public;
grant execute on function public.has_admin_role(text[]) to authenticated;

drop policy if exists "Owners can read all admin memberships"
  on public.admin_users;
create policy "Owners can read all admin memberships"
  on public.admin_users
  for select
  to authenticated
  using ((select public.has_admin_role(array['Owner'])));

create or replace function public.prevent_last_owner_removal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'Owner' then
    perform pg_advisory_xact_lock(19483721);

    if tg_op = 'DELETE' then
      if not exists (
        select 1
        from public.admin_users
        where role = 'Owner'
          and user_id <> old.user_id
      ) then
        raise exception 'The last Owner account cannot be removed.';
      end if;
    elsif new.role <> 'Owner' then
      if not exists (
        select 1
        from public.admin_users
        where role = 'Owner'
          and user_id <> old.user_id
      ) then
        raise exception 'The last Owner account cannot be demoted.';
      end if;
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function public.prevent_last_owner_removal() from public;
revoke all on function public.prevent_last_owner_removal() from anon, authenticated;
grant execute on function public.prevent_last_owner_removal() to service_role;

drop trigger if exists protect_last_admin_owner on public.admin_users;
create trigger protect_last_admin_owner
  before update of role or delete on public.admin_users
  for each row
  execute function public.prevent_last_owner_removal();

drop policy if exists "Admins can manage products"
  on public.products;
create policy "Admins can manage products"
  on public.products
  for all
  to authenticated
  using (
    (select public.has_admin_role(array['Owner', 'Admin', 'Product Manager']))
  )
  with check (
    (select public.has_admin_role(array['Owner', 'Admin', 'Product Manager']))
  );

create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.product_categories enable row level security;
revoke all on public.product_categories from anon, authenticated;
grant select on public.product_categories to anon, authenticated;
grant insert, update on public.product_categories to authenticated;

drop policy if exists "Public can read active product categories"
  on public.product_categories;
create policy "Public can read active product categories"
  on public.product_categories
  for select
  to anon, authenticated
  using (is_active);

drop policy if exists "Product managers can manage categories"
  on public.product_categories;
create policy "Product managers can manage categories"
  on public.product_categories
  for all
  to authenticated
  using (
    (select public.has_admin_role(array['Owner', 'Admin', 'Product Manager']))
  )
  with check (
    (select public.has_admin_role(array['Owner', 'Admin', 'Product Manager']))
  );

insert into public.product_categories (name, slug, sort_order)
values
  ('Candles', 'candles', 1),
  ('Gift Sets', 'gift-sets', 2),
  ('Accessories', 'accessories', 3),
  ('Other', 'other', 4)
on conflict (slug) do nothing;

create or replace function public.sync_renamed_product_category()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.name is distinct from new.name then
    update public.products
    set category = new.name
    where category = old.name;
  end if;
  return new;
end;
$$;

revoke all on function public.sync_renamed_product_category() from public;
revoke all on function public.sync_renamed_product_category() from anon, authenticated;
grant execute on function public.sync_renamed_product_category() to authenticated;

drop trigger if exists product_category_renamed on public.product_categories;
create trigger product_category_renamed
  after update of name on public.product_categories
  for each row
  execute function public.sync_renamed_product_category();

drop policy if exists "Admins can manage team members"
  on public.team_members;
create policy "Admins can manage team members"
  on public.team_members
  for all
  to authenticated
  using ((select public.has_admin_role(array['Owner', 'Admin', 'Editor'])))
  with check ((select public.has_admin_role(array['Owner', 'Admin', 'Editor'])));

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Product Manager']))
  );

drop policy if exists "Admins can replace product images" on storage.objects;
create policy "Admins can replace product images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Product Manager']))
  )
  with check (
    bucket_id = 'product-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Product Manager']))
  );

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Product Manager']))
  );

drop policy if exists "Admins can upload team photos" on storage.objects;
create policy "Admins can upload team photos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'team-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Editor']))
  );

drop policy if exists "Admins can replace team photos" on storage.objects;
create policy "Admins can replace team photos"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'team-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Editor']))
  )
  with check (
    bucket_id = 'team-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Editor']))
  );

drop policy if exists "Admins can delete team photos" on storage.objects;
create policy "Admins can delete team photos"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'team-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Editor']))
  );

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
) values (
  'site-images',
  'site-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can read site images" on storage.objects;
create policy "Anyone can read site images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'site-images');

drop policy if exists "Editors can upload site images" on storage.objects;
create policy "Editors can upload site images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'site-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Editor']))
  );

drop policy if exists "Editors can replace site images" on storage.objects;
create policy "Editors can replace site images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'site-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Editor']))
  )
  with check (
    bucket_id = 'site-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Editor']))
  );

drop policy if exists "Editors can delete site images" on storage.objects;
create policy "Editors can delete site images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'site-images'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Editor']))
  );

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

drop policy if exists "Public can read published site settings"
  on public.site_settings;
create policy "Public can read published site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (key = 'public');

drop policy if exists "Editors can manage site settings"
  on public.site_settings;
create policy "Editors can manage site settings"
  on public.site_settings
  for all
  to authenticated
  using (
    key = 'public'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Editor']))
  )
  with check (
    key = 'public'
    and (select public.has_admin_role(array['Owner', 'Admin', 'Editor']))
  );

create or replace function public.set_site_settings_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_settings_updated_at on public.site_settings;
create trigger site_settings_updated_at
  before update on public.site_settings
  for each row
  execute function public.set_site_settings_updated_at();

insert into public.site_settings (key, value)
values (
  'public',
  '{
    "theme": {
      "background": "#f5efe5",
      "surface": "#fffcf7",
      "accent": "#91615a",
      "accentDeep": "#7c5049",
      "text": "#2e2620",
      "heading": "#2e2620",
      "displayFont": "Fraunces",
      "bodyFont": "Inter",
      "buttonRadius": "pill"
    },
    "brand": {
      "name": "CraftBloom",
      "tagline": "Light Up Your Life",
      "shortDescription": "Premium handmade candles, hand-poured in small batches with thoughtfully blended scents.",
      "location": "Rahim Yar Khan, Pakistan",
      "email": "hello@craftbloom.pk",
      "phone": "+92 300 123 4567",
      "whatsapp": "+92 300 123 4567",
      "shippingNote": "Free delivery across Pakistan on orders over Rs 5,000.",
      "addressLine1": "Studio 04, Garden Town",
      "addressLine2": "Rahim Yar Khan, Punjab 64200",
      "hours": "Mon–Sat, 10:00 AM – 7:00 PM (PKT)",
      "instagram": "https://www.instagram.com/craftbloom.pk",
      "facebook": "https://www.facebook.com/craftbloom.pk",
      "logoUrl": "",
      "logoPath": ""
    },
    "home": {
      "heroEyebrow": "Hand-poured in Rahim Yar Khan, Pakistan",
      "heroTitle": "Light Up",
      "heroEmphasis": "Your Life",
      "heroLead": "Handmade Scented Candles, Made With Love in Rahim Yar Khan.",
      "heroPrimaryLabel": "Shop Collection",
      "heroSecondaryLabel": "Explore Our Story",
      "brandQuote": "We don''t sell candles. We sell calm for your tired day.",
      "brandText": "A candle can''t fix a long day. But it can change the room you come home to — the light, the scent, the permission to slow down. That''s what we make, one small batch at a time.",
      "featuredEyebrow": "Featured candles",
      "featuredTitle": "Small-batch scents to love.",
      "featuredIntro": "Discover hand-poured fragrances made for quiet evenings and thoughtful gifts.",
      "whyTitle": "Made the slow way, for a reason.",
      "whyIntro": "Small-batch candles made slowly, with attention to the details that make an everyday space feel special.",
      "storyTitle": "From a kitchen table to your evening ritual.",
      "storyIntro": "CraftBloom began with one wax melter, a stack of amber jars and a stubborn belief: a candle should feel made, not manufactured.",
      "reviewsTitle": "A little glow, well received.",
      "reviewsIntro": "Real notes from the homes our candles have found — evenings slowed, rooms softened, gifts remembered.",
      "instagramTitle": "Follow the glow.",
      "instagramIntro": "Daily pours, studio corners and the occasional candle-lit evening.",
      "ctaTitle": "Bring Warmth Into Your Space.",
      "ctaIntro": "Find the scent that fits your evening — or let us help you choose. Every candle is poured, wrapped and sent with care from our studio."
    },
    "about": {
      "heroTitle": "Small-batch candles, made for the moments that matter.",
      "storyTitle": "A little more warmth in the everyday.",
      "storyParagraph1": "CraftBloom began with a simple idea: a thoughtfully made candle can turn an ordinary evening into a moment to slow down. From our home, we pour each batch with care and create fragrances for quiet nights, thoughtful gifts and the everyday in between.",
      "storyParagraph2": "Our collection is intentionally small, so every scent has room to make its own impression.",
      "teamTitle": "Meet the CraftBloom team.",
      "teamIntro": "A small team bringing our candle collection to life.",
      "ctaTitle": "Bring a little CraftBloom home."
    },
    "contact": {
      "heroEyebrow": "We’re here to help",
      "heroTitle": "Let’s talk candles.",
      "heroIntro": "Questions about a scent, an order or a gift? Send us a note and we’ll be happy to help.",
      "infoTitle": "We’d love to hear from you.",
      "formTitle": "Send us a message",
      "formIntro": "Submitting opens a WhatsApp draft for you to send."
    },
    "footer": {
      "newsletterTitle": "Join the bloom list",
      "newsletterIntro": "Be first to hear about new pours, seasonal scents and studio stories.",
      "paymentMethodsText": "Cash on Delivery, JazzCash, Easypaisa"
    },
    "sections": {
      "brandIntro": true,
      "featuredProducts": true,
      "whyChoose": true,
      "storyPreview": true,
      "customerReviews": true,
      "instagram": true,
      "finalCta": true
    }
  }'::jsonb
)
on conflict (key) do nothing;

create table if not exists public.site_promotions (
  id smallint primary key default 1 check (id = 1),
  message text not null,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.site_promotions enable row level security;
revoke all on public.site_promotions from anon, authenticated;
grant select on public.site_promotions to anon, authenticated;
grant insert, update on public.site_promotions to authenticated;

drop policy if exists "Public can read promotion message"
  on public.site_promotions;
create policy "Public can read promotion message"
  on public.site_promotions
  for select
  to anon, authenticated
  using (id = 1);

drop policy if exists "Product managers can manage promotions"
  on public.site_promotions;
create policy "Product managers can manage promotions"
  on public.site_promotions
  for all
  to authenticated
  using (
    id = 1
    and (select public.has_admin_role(array['Owner', 'Admin', 'Product Manager']))
  )
  with check (
    id = 1
    and (select public.has_admin_role(array['Owner', 'Admin', 'Product Manager']))
  );

insert into public.site_promotions (id, message, is_active)
values (
  1,
  'Free delivery across Pakistan on orders over Rs 5,000.',
  true
)
on conflict (id) do nothing;

drop trigger if exists site_promotions_updated_at on public.site_promotions;
create trigger site_promotions_updated_at
  before update on public.site_promotions
  for each row
  execute function public.set_site_settings_updated_at();
