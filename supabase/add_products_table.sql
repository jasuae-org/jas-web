-- ============================================================================
-- JAS MIDDLE EAST — Production Migration: First-Class Products Sub-Pages
-- Run this script once in Supabase Dashboard -> SQL Editor
-- ============================================================================
-- Prerequisites:
--   1. public.product_categories table exists (from supabase/schema.sql)
--   2. public.handle_updated_at() trigger function exists (from supabase/schema.sql)
--   3. public.is_cms_admin() function exists (from supabase/grant_admin.sql)
-- ============================================================================

-- 1. Create relational products table linked to product_categories
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.product_categories(id) on delete cascade,
  slug text not null,
  name text not null,
  short_description text not null default '',
  description text not null default '',
  image_url text not null default '',
  gallery_urls jsonb not null default '[]'::jsonb, -- string[]
  specifications jsonb not null default '[]'::jsonb, -- Array<{ label: string; value: string }>
  features jsonb not null default '[]'::jsonb, -- string[]
  applications jsonb not null default '[]'::jsonb, -- string[]
  brands jsonb not null default '[]'::jsonb, -- string[]
  is_active boolean not null default true,
  sort_order integer not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_category_slug_unique unique (category_id, slug)
);

-- 2. Indexes for fast category listing, slug lookup, and public queries
create index if not exists idx_products_category_sort
  on public.products (category_id, sort_order, name);

create index if not exists idx_products_slug
  on public.products (slug);

create index if not exists idx_products_active
  on public.products (is_active)
  where is_active = true;

-- 3. Auto-update updated_at timestamp on row modification
drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

-- 4. Row Level Security (RLS) & PostgreSQL Privileges
alter table public.products enable row level security;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  using (is_active = true);

drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products for all
  using (public.is_cms_admin())
  with check (public.is_cms_admin());

-- 5. Idempotent Auto-Backfill: migrate existing category.products[] items into public.products
insert into public.products (
  category_id,
  slug,
  name,
  short_description,
  description,
  image_url,
  applications,
  brands,
  sort_order
)
select
  c.id as category_id,
  trim(both '-' from regexp_replace(lower(trim(item.product_name)), '[^a-z0-9]+', '-', 'g')) as slug,
  trim(item.product_name) as name,
  '' as short_description,
  '' as description,
  c.image_url as image_url,
  coalesce(c.applications, '[]'::jsonb) as applications,
  coalesce(c.brands, '[]'::jsonb) as brands,
  item.ord::integer as sort_order
from public.product_categories c
cross join lateral jsonb_array_elements_text(coalesce(c.products, '[]'::jsonb)) with ordinality as item(product_name, ord)
where trim(item.product_name) <> ''
on conflict (category_id, slug) do nothing;

-- 6. Verify migrated count
select count(*) as total_products_migrated from public.products;
