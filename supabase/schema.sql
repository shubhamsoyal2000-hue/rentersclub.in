-- ============================================================
-- Renters Club — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID extension (usually already enabled)
create extension if not exists "pgcrypto";

-- ============================================================
-- PROPERTIES TABLE
-- ============================================================
create table if not exists public.properties (
  id                   uuid        default gen_random_uuid() primary key,
  property_id          text        not null unique,
  title                text        not null,
  rent                 integer     not null check (rent >= 0),
  deposit              integer     not null check (deposit >= 0),
  maintenance          integer     not null default 0 check (maintenance >= 0),
  property_type        text        not null check (property_type in ('1RK', '1BHK', '2BHK', '3BHK')),
  furnishing_status    text        not null check (furnishing_status in ('Unfurnished', 'Semi-Furnished', 'Fully Furnished')),
  bedrooms             integer     not null check (bedrooms >= 0),
  bathrooms            integer     not null check (bathrooms >= 1),
  approximate_location text        not null,
  landmark             text,
  amenities            text[]      not null default '{}',
  photos               text[]      not null default '{}',
  availability         text        not null default 'Available' check (availability in ('Available', 'Coming Soon')),
  is_rented            boolean     not null default false,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

-- Index for common filters
create index if not exists idx_properties_type        on public.properties (property_type);
create index if not exists idx_properties_is_rented   on public.properties (is_rented);
create index if not exists idx_properties_availability on public.properties (availability);
create index if not exists idx_properties_rent         on public.properties (rent);
create index if not exists idx_properties_created_at  on public.properties (created_at desc);

-- Auto-update updated_at
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at on public.properties;
create trigger set_updated_at
  before update on public.properties
  for each row execute function public.handle_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.properties enable row level security;

-- Anyone can read properties
create policy "Public read access"
  on public.properties
  for select
  using (true);

-- Only authenticated users (admin) can insert
create policy "Authenticated insert"
  on public.properties
  for insert
  with check (auth.role() = 'authenticated');

-- Only authenticated users can update
create policy "Authenticated update"
  on public.properties
  for update
  using (auth.role() = 'authenticated');

-- Only authenticated users can delete
create policy "Authenticated delete"
  on public.properties
  for delete
  using (auth.role() = 'authenticated');

-- ============================================================
-- STORAGE BUCKET
-- ============================================================

-- Create the storage bucket for property photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'property-photos',
  'property-photos',
  true,
  10485760,  -- 10 MB limit per file
  array['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
)
on conflict (id) do nothing;

-- Public can view photos
create policy "Public photo access"
  on storage.objects
  for select
  using (bucket_id = 'property-photos');

-- Authenticated users can upload photos
create policy "Authenticated photo upload"
  on storage.objects
  for insert
  with check (bucket_id = 'property-photos' and auth.role() = 'authenticated');

-- Authenticated users can delete photos
create policy "Authenticated photo delete"
  on storage.objects
  for delete
  using (bucket_id = 'property-photos' and auth.role() = 'authenticated');

-- ============================================================
-- SAMPLE DATA (optional — remove if not needed)
-- ============================================================
/*
insert into public.properties
  (property_id, title, rent, deposit, maintenance, property_type, furnishing_status, bedrooms, bathrooms, approximate_location, landmark, amenities, availability, is_rented)
values
  ('RC-001', 'Bright 2BHK in Block A', 28000, 56000, 2000, '2BHK', 'Semi-Furnished', 2, 2, 'Sushant Lok Phase 1 - Block A', 'Near MDI Gurgaon', ARRAY['Air Conditioning', 'Parking', 'Lift', 'Security', 'Power Backup'], 'Available', false),
  ('RC-002', 'Cozy 1BHK near Main Market', 16000, 32000, 1500, '1BHK', 'Fully Furnished', 1, 1, 'Sushant Lok Phase 1 - Main Market', 'Near Sushant Lok Market', ARRAY['Air Conditioning', 'Geyser', 'Modular Kitchen', 'Wardrobe'], 'Available', false),
  ('RC-003', 'Spacious 3BHK with Parking', 45000, 90000, 3000, '3BHK', 'Unfurnished', 3, 2, 'Sushant Lok Phase 1 - Block C', 'Near HUDA City Centre', ARRAY['Parking', 'Lift', 'Security', 'Power Backup', 'CCTV', 'Gym'], 'Available', false);
*/
