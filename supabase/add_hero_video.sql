-- ============================================================================
-- JAS MIDDLE EAST — Production Migration: Hero Background Video (Cloudinary)
-- Run this script once in Supabase Dashboard -> SQL Editor
-- ============================================================================

alter table public.site_settings
  add column if not exists hero_video_url text not null default '';

-- Verify column exists
select id, hero_image_url, hero_video_url
from public.site_settings
limit 1;

