-- ============================================================================
-- Grant CMS Admin Permission to admin@jasmeuae.com in Supabase
-- Run this in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Stamp role = 'admin' into Supabase Auth app_metadata for admin@jasmeuae.com
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb,
    email_confirmed_at = coalesce(email_confirmed_at, now())
where lower(email) = 'admin@jasmeuae.com';

-- 2. Create an explicit admin_users table for easy future admin management
create table if not exists public.admin_users (
  email text primary key,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

insert into public.admin_users (email, role)
values ('admin@jasmeuae.com', 'admin')
on conflict (email) do update set role = 'admin';

alter table public.admin_users enable row level security;

-- 3. Helper function to verify if current JWT belongs to an approved CMS admin
create or replace function public.is_cms_admin()
returns boolean
language sql
stable
security definer
as $$
  select
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or exists (
      select 1
      from public.admin_users au
      where lower(au.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;

-- 4. Grant table-level PostgreSQL privileges (required alongside RLS policies)
grant usage on schema public to anon, authenticated;
grant select on public.site_settings, public.product_categories, public.brands to anon, authenticated;
grant insert on public.enquiries to anon, authenticated;
grant insert, update, delete on public.site_settings, public.product_categories, public.brands, public.enquiries to authenticated;
grant execute on function public.is_cms_admin() to anon, authenticated;

-- 5. Upgrade RLS policies so ONLY granted CMS admins can write/manage CMS data
drop policy if exists "Authenticated can manage site_settings" on public.site_settings;
create policy "Admins can manage site_settings"
  on public.site_settings for all
  using (public.is_cms_admin())
  with check (public.is_cms_admin());

drop policy if exists "Authenticated can manage product_categories" on public.product_categories;
create policy "Admins can manage product_categories"
  on public.product_categories for all
  using (public.is_cms_admin())
  with check (public.is_cms_admin());

drop policy if exists "Authenticated can manage brands" on public.brands;
create policy "Admins can manage brands"
  on public.brands for all
  using (public.is_cms_admin())
  with check (public.is_cms_admin());

drop policy if exists "Authenticated can manage enquiries" on public.enquiries;
create policy "Admins can manage enquiries"
  on public.enquiries for all
  using (public.is_cms_admin())
  with check (public.is_cms_admin());

-- Verify grant succeeded
select id, email, raw_app_meta_data, email_confirmed_at
from auth.users
where lower(email) = 'admin@jasmeuae.com';
