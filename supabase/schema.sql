-- ============================================================================
-- JAS MIDDLE EAST — Building & Construction Materials Trading LLC
-- Supabase PostgreSQL CMS Schema & Row Level Security Policies
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. Site Settings (Singleton CMS configuration)
create table if not exists public.site_settings (
  id text primary key default 'default',
  company_name text not null default 'JAS MIDDLE EAST',
  company_subtitle text not null default 'Building & Construction Materials Trading LLC',
  tagline text not null default 'Your Complete Construction & Industrial Supply Partner in the UAE',
  hero_kicker text not null default 'BUILDING & CONSTRUCTION MATERIALS SUPPLY',
  hero_title_prefix text not null default 'Materials That Build',
  hero_title_highlight text not null default 'Progress.',
  hero_subtitle text not null default 'A trusted supplier of high-quality building and construction materials across the UAE, serving residential, commercial and industrial projects.',
  hero_image_url text not null default '/images/hero-engineer.jpg',
  hero_video_url text not null default '',
  about_title_prefix text not null default 'Supplying the Foundations of',
  about_title_highlight text not null default 'Modern Construction.',
  about_summary text not null,
  about_full_paragraphs jsonb not null default '[]'::jsonb,
  about_image_url text not null default '/images/about-building.jpg',
  vision_text text not null,
  mission_text text not null,
  core_values jsonb not null default '[]'::jsonb,
  product_philosophy jsonb not null default '[]'::jsonb,
  phone text not null default '+971 50 199 3476',
  mobile text not null default '+971 50 199 3476',
  email text not null default 'sales@jasmeuae.com',
  address text not null default 'Po Box - 40679, Deira - Dubai, U.A.E.',
  website text not null default 'www.jasmeuae.com',
  skyline_image_url text not null default 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=85',
  seo_title text not null,
  seo_description text not null,
  updated_at timestamptz not null default now()
);

-- 2. Product Categories (19+ Construction & Industrial Categories)
create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  code text not null, -- e.g. '01', '02'
  slug text not null unique,
  name text not null,
  short_name text not null,
  description text not null,
  products jsonb not null default '[]'::jsonb, -- string[]
  applications jsonb not null default '[]'::jsonb, -- string[]
  brands jsonb not null default '[]'::jsonb, -- string[]
  image_url text not null,
  is_featured boolean not null default false,
  is_hero_featured boolean not null default false,
  sort_order integer not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2b. Products (Individual product detail pages under each category)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.product_categories(id) on delete cascade,
  slug text not null,
  name text not null,
  short_description text not null default '',
  description text not null default '',
  image_url text not null default '',
  gallery_urls jsonb not null default '[]'::jsonb,
  specifications jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  applications jsonb not null default '[]'::jsonb,
  brands jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_category_slug_unique unique (category_id, slug)
);

create index if not exists idx_products_category_sort
  on public.products (category_id, sort_order, name);
create index if not exists idx_products_slug
  on public.products (slug);

create index if not exists idx_product_categories_slug on public.product_categories (slug);
create index if not exists idx_product_categories_sort on public.product_categories (sort_order);
create index if not exists idx_product_categories_featured on public.product_categories (is_featured);

-- 3. Partner Brands
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  category_group text not null default 'General',
  logo_url text,
  accent_color text default '#064E46',
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_brands_featured on public.brands (is_featured, sort_order);

-- 4. Quote & Contact Enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  company_name text,
  email text not null,
  phone text not null,
  category text,
  enquiry_type text not null default 'Product Enquiry',
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'closed')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_enquiries_status on public.enquiries (status, created_at desc);

-- Updated_at trigger helper
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at before update on public.site_settings
for each row execute function public.handle_updated_at();

drop trigger if exists trg_product_categories_updated_at on public.product_categories;
create trigger trg_product_categories_updated_at before update on public.product_categories
for each row execute function public.handle_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at before update on public.products
for each row execute function public.handle_updated_at();

drop trigger if exists trg_brands_updated_at on public.brands;
create trigger trg_brands_updated_at before update on public.brands
for each row execute function public.handle_updated_at();

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at before update on public.enquiries
for each row execute function public.handle_updated_at();

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================
alter table public.site_settings enable row level security;
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.brands enable row level security;
alter table public.enquiries enable row level security;

-- Public read access for published CMS content
create policy "Public can read site_settings"
  on public.site_settings for select using (true);

create policy "Public can read product_categories"
  on public.product_categories for select using (true);

create policy "Public can read active products"
  on public.products for select using (is_active = true);

create policy "Public can read brands"
  on public.brands for select using (true);

-- Public can submit new enquiries
create policy "Public can insert enquiries"
  on public.enquiries for insert with check (true);

-- Authenticated admin users have full CMS control
create policy "Authenticated can manage site_settings"
  on public.site_settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated can manage product_categories"
  on public.product_categories for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated can manage products"
  on public.products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated can manage brands"
  on public.brands for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated can manage enquiries"
  on public.enquiries for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
