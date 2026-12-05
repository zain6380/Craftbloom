# CraftBloom admin setup

## 1. Configure Supabase

Create a Supabase project, then copy `.env.example` to `.env.local` and set:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (the public anon/publishable key only)

Never put a Supabase service-role key or an admin password in a `VITE_*`
variable or in client code. Restart Vite after changing environment values.

## 2. Create the database and storage policies

Run [`supabase/schema.sql`](../supabase/schema.sql) in the Supabase SQL Editor.
The schema creates the product and admin-membership tables, Row Level Security
policies, the public product-image bucket, and starter catalog records. Starter
products have stock set to zero; update stock in the dashboard before accepting
orders for them.

After the admin account is authorized, run
[`supabase/team-photos.sql`](../supabase/team-photos.sql) in the SQL Editor. It
creates the team profile table, seeds the current team names and roles without
demo photos, and adds a public-read/admin-write team image bucket. Admins can
upload, replace, or remove each team photo from Website Settings.

## 3. Authorize an admin

Create the admin account in Supabase Authentication. Copy that user's UUID and
add it to the protected membership table from the SQL Editor:

```sql
insert into public.admin_users (user_id)
values ('AUTH_USER_UUID');
```

Only users listed in `admin_users` pass the application guard and the database
and storage policies. Do not add a public admin sign-up page. Disable public
sign-ups in Supabase Authentication settings if customers should not be able to
create Auth accounts.

Open `/admin/login` and sign in using the Supabase Auth account. The storefront
uses only products that are both active and published. Product image reads are
public; uploads, replacements, and deletion require an authorized admin. Team
photo writes also require an authorized admin.

For Netlify, the `public/_redirects` file routes direct SPA links such as
`/admin/login` to the app entry point. Set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` in the hosting provider's environment settings and
redeploy after changing them.

## Local development without Supabase

If both Supabase environment variables are unset, public pages use the existing
local catalog so the storefront still runs. Admin pages remain unavailable until
Supabase is configured. A partial or invalid Supabase configuration is reported
instead of silently falling back to local data.
