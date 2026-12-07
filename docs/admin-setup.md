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

## 3. Authorize an admin

Create the admin account in Supabase Authentication. Copy that user's UUID and
add it to the protected membership table from the SQL Editor:

```sql
insert into public.admin_users (user_id)
values ('AUTH_USER_UUID');
```

Only users listed in `admin_users` pass the application guard and the database
and storage policies.

## 4. Set up team photos and the website editor

Run [`supabase/team-photos.sql`](../supabase/team-photos.sql) in the SQL Editor.
It creates the team profile table, seeds the current team names and roles
without demo photos, and adds a public-read/admin-write team image bucket.

Then run [`supabase/admin-cms.sql`](../supabase/admin-cms.sql). This migration:

- Adds role-based access (`Owner`, `Admin`, `Editor`, and `Product Manager`).
  Existing admin members become `Owner` so their access is preserved.
- Creates editable website content/theme settings, product categories, and
  storefront promotion settings with role-specific Row Level Security.
- Adds the protected site-logo image bucket. Product Managers can edit products,
  categories, and promotions; Editors can edit website content and team profiles;
  Owners and Admins can do both.
- Adds a protected activity log for product, category, team, storefront, and
  admin-access changes. Only Owners and Admins can view the report.

The Activity log records changes made after this migration is applied; it does
not reconstruct earlier edits. Password values are never stored in the report.
When updating an existing project, rerun `admin-cms.sql` to add the audit table
and triggers, then redeploy `manage-admin-users` so user and role changes are
recorded too.

## 5. Enable storefront orders

After applying `admin-cms.sql`, run [`supabase/orders.sql`](../supabase/orders.sql)
in the Supabase SQL Editor. It creates the customer order tables, a server-side
order function that validates product availability and current database prices,
available inventory, admin-only order access, and Realtime publication for new
orders and status changes. Checkout reserves stock atomically, preventing
orders from exceeding the available quantity. Cancelling an eligible order
returns its reserved items to stock. The function uses the existing Rs 350
delivery fee and free shipping threshold of Rs 5,000. It does not process
payments; orders remain pending admin review.

Customers can cancel their order from the order-received screen until an admin
confirms it. The screen refreshes the order status while it remains open. If an
admin confirms first, online cancellation is blocked and the customer is asked
to contact the team.

The storefront saves orders directly for admin review and does not open
WhatsApp during checkout. Automatic WhatsApp messages after an admin confirms
an order use the Meta WhatsApp Cloud API. Checkout asks customers to consent to
one order update; the server checks that consent, the order's confirmed status,
and the caller's admin role before sending. Failed sends are recorded on the
order and can be retried from Admin > Orders. Never put WhatsApp credentials
in `.env.local`, Netlify frontend variables, or any `VITE_*` setting.

Configure these values as Supabase Edge Function secrets (not frontend
variables):

- `WHATSAPP_ACCESS_TOKEN`: Meta permanent/system-user access token.
- `WHATSAPP_PHONE_NUMBER_ID`: WhatsApp Business phone number ID.
- `WHATSAPP_TEMPLATE_NAME`: exact name of the approved template.
- `WHATSAPP_TEMPLATE_LANGUAGE`: approved language code, such as `en_US`.
- `WHATSAPP_GRAPH_API_VERSION`: supported Graph API version, such as `vXX.0`.
- `WHATSAPP_TEMPLATE_PARAMETER_MAPPING`: JSON array mapping approved body
  placeholders from left to right. Supported values are `customer_name`,
  `order_number`, `total`, `payment_method`, and `city`. For a template with
  three body placeholders ordered as customer name, order number, and total,
  use `["customer_name","order_number","total"]`. Use `[]` for a template with
  no body placeholders.

Apply the current `orders.sql` before deployment so the consent and delivery
tracking columns exist. Deploy the sender from the project folder:

```sh
npx supabase functions deploy send-order-confirmation --project-ref YOUR_PROJECT_REF
```

In Supabase Dashboard > Edge Functions > Secrets, set all six values above.
Match the mapping order and language exactly to the approved template. An
Admin must confirm an order before the send action is available. If the
message fails, the order remains confirmed and an authorized admin can retry
from its WhatsApp update column.

The Admin Orders page and top-bar notifications require an authenticated
Owner, Admin, or Product Manager session. Enable browser-session sound from
the notification panel; browsers require this user gesture before playing
audio. Apply this SQL before testing checkout or live order notifications.

Open `/admin/login` and sign in using the Supabase Auth account. The storefront
uses only products that are both active and published. Product image reads are
public; uploads, replacements, and deletion require an authorized admin. Team
photo writes also require an authorized admin.

Do not add a public admin sign-up page. Disable public sign-ups in Supabase
Authentication settings if customers should not be able to create Auth accounts.

## 6. Enable admin invitations

The Owner-only Admin users page creates invites and assigns roles through the
Supabase Edge Function. From the project folder, run:

```sh
npx supabase init
npx supabase login
npx supabase functions deploy manage-admin-users --remote=YOUR_PROJECT_REF
```

Run `npx supabase init` only if the project does not already have
`supabase/config.toml` or `supabase/config.jsonc`.
The function uses Supabase's server-side `SUPABASE_SERVICE_ROLE_KEY`; never add
that key to `.env.local`, Netlify variables, or any `VITE_*` setting. Configure
the Supabase Auth **Site URL** and allowed redirect URLs for your deployed site.
Add these local callback URLs to Authentication > URL Configuration while
testing locally:

- `http://localhost:5173/admin/accept-invite`
- `http://127.0.0.1:5173/admin/accept-invite`

Also allow `https://YOUR_SITE_DOMAIN/admin/accept-invite` for production. Local
invite links only work on the same computer while the Vite server is running;
use the deployed site when inviting someone on another device. The invite page
lets the new member set their password after Supabase verifies the link.

Supabase's built-in email sender is rate limited. For repeated staff invitations,
configure a custom SMTP provider under Supabase Authentication email settings.
If an email is already listed with an invite pending, sending the same invite
again is blocked; use the original link if it is still valid. If that invite is
expired or points to the wrong local URL, remove only that unconfirmed invite
from Authentication > Users, then create a fresh invitation. Do not remove
confirmed users. Verify
`manage-admin-users` shows as deployed in the Supabase Edge Functions dashboard;
an HTTP 404 from its endpoint means the function is not deployed to that project.

Owners can also choose **Set password now** when creating an account, or set a
password for an existing admin from the member list. This does not send email
and confirms the account email; share the password with the user through a
separate secure channel. Password changes are handled by the Owner-only Edge
Function and are not persisted to browser storage or a database.

## Editing the storefront

Owners, Admins, and Editors can change theme colors/fonts/button shape, upload a
logo, edit homepage/About/Contact/footer copy, and manage team profiles/photos.
Owners, Admins, and Product Managers can maintain product listings and categories
and publish/pause the announcement promotion. Product discounts are changed in
each product's sale-price field.

For Netlify, the `public/_redirects` file routes direct SPA links such as
`/admin/login` to the app entry point. Set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` in the hosting provider's environment settings and
redeploy after changing them.

## Local development without Supabase

If both Supabase environment variables are unset, public pages use the existing
local catalog so the storefront still runs. Admin pages remain unavailable until
Supabase is configured. A partial or invalid Supabase configuration is reported
instead of silently falling back to local data.
