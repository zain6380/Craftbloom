create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  designation text not null,
  bio text not null default '',
  image_url text,
  image_path text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.team_members (slug, name, designation, bio, sort_order)
values
  ('fareeza-iqbal', 'Fareeza Iqbal', 'CEO', '', 1),
  ('ayesha', 'Ayesha', 'Co-Founder', '', 2),
  ('zain-ul-abideen', 'Zain Ul Abideen', 'CTO', '', 3)
on conflict (slug) do update
set
  name = excluded.name,
  designation = excluded.designation,
  sort_order = excluded.sort_order;

create or replace function public.set_team_member_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists team_members_updated_at on public.team_members;
create trigger team_members_updated_at
  before update on public.team_members
  for each row
  execute function public.set_team_member_updated_at();

alter table public.team_members enable row level security;
revoke all on public.team_members from anon, authenticated;
grant select on public.team_members to anon, authenticated;
grant insert, update, delete on public.team_members to authenticated;

drop policy if exists "Public can read active team members"
  on public.team_members;
create policy "Public can read active team members"
  on public.team_members
  for select
  to anon, authenticated
  using (is_active);

drop policy if exists "Admins can manage team members"
  on public.team_members;
create policy "Admins can manage team members"
  on public.team_members
  for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
) values (
  'team-images',
  'team-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can read team photos"
  on storage.objects;
create policy "Anyone can read team photos"
  on storage.objects
  for select
  to public
  using (bucket_id = 'team-images');

drop policy if exists "Admins can upload team photos"
  on storage.objects;
create policy "Admins can upload team photos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'team-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can replace team photos"
  on storage.objects;
create policy "Admins can replace team photos"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'team-images'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'team-images'
    and (select public.is_admin())
  );

drop policy if exists "Admins can delete team photos"
  on storage.objects;
create policy "Admins can delete team photos"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'team-images'
    and (select public.is_admin())
  );
