-- SkyKey Direct: Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this in your Supabase SQL Editor to provision tables, buckets, and policies.

create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  email text,
  role text not null default 'seeker' check (role in ('seeker', 'owner', 'admin')),
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- 2. Owner Verifications (KYC + C of O + Survey Plan)
create table if not exists public.owner_verifications (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  gov_id_number text not null,
  c_of_o_path text not null,
  survey_plan_path text not null,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  reviewer_note text,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.owner_verifications enable row level security;

create policy "Owners can view their own verification"
  on public.owner_verifications for select
  using (
    auth.uid() = owner_id
    or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Owners can submit verification"
  on public.owner_verifications for insert
  with check (auth.uid() = owner_id);

create policy "Owners can re-submit rejected verification or admins can review"
  on public.owner_verifications for update
  using (
    auth.uid() = owner_id
    or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- 3. Properties (only verified owners can insert/publish)
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  property_type text not null check (property_type in ('Duplex', 'Flat', 'Bungalow', 'Self-Contain', 'Terrace')),
  address text not null,
  city text not null,
  state text not null,
  price_per_annum numeric(14, 2) not null check (price_per_annum > 0),
  caution_deposit numeric(14, 2) not null default 0,
  bedrooms integer not null default 1,
  bathrooms integer not null default 1,
  size_sqm integer,
  power_supply text not null,
  power_hours_per_day integer not null default 12,
  has_solar_backup boolean not null default false,
  water_supply text not null,
  distance_to_road_meters integer not null,
  road_condition text not null check (road_condition in ('Paved', 'Graded', 'Untarred')),
  has_parking boolean not null default true,
  is_gated_security boolean not null default false,
  status text not null default 'available' check (status in ('available', 'under_offer', 'rented_sold')),
  created_at timestamptz not null default now()
);

alter table public.properties enable row level security;

create policy "Verified properties are publicly viewable"
  on public.properties for select
  using (
    exists (
      select 1 from public.owner_verifications ov
      where ov.owner_id = properties.owner_id and ov.status = 'verified'
    )
    or auth.uid() = owner_id
  );

create policy "Verified owners can insert properties"
  on public.properties for insert
  with check (
    auth.uid() = owner_id
    and exists (
      select 1 from public.owner_verifications ov
      where ov.owner_id = auth.uid() and ov.status = 'verified'
    )
  );

create policy "Owners can update their own properties"
  on public.properties for update
  using (auth.uid() = owner_id);

-- 4. Property Images
create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  image_url text not null,
  caption text,
  category text default 'Exterior',
  is_cover boolean not null default false,
  display_order integer not null default 0
);

alter table public.property_images enable row level security;

create policy "Property images are publicly viewable"
  on public.property_images for select
  using (true);

create policy "Property owners can manage images"
  on public.property_images for all
  using (
    exists (
      select 1 from public.properties p
      where p.id = property_images.property_id and p.owner_id = auth.uid()
    )
  );

-- 5. Bids (Authenticated seekers only)
create table if not exists public.bids (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  bidder_id uuid not null references public.profiles(id) on delete cascade,
  bid_amount_per_annum numeric(14, 2) not null check (bid_amount_per_annum > 0),
  proposed_move_in date not null,
  message text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'withdrawn')),
  created_at timestamptz not null default now()
);

alter table public.bids enable row level security;

create policy "Authenticated seekers can place bids on others properties"
  on public.bids for insert
  with check (
    auth.uid() = bidder_id
    and not exists (
      select 1 from public.properties p
      where p.id = property_id and p.owner_id = auth.uid()
    )
  );

create policy "Bidders and property owners can view bids"
  on public.bids for select
  using (
    auth.uid() = bidder_id
    or exists (
      select 1 from public.properties p
      where p.id = bids.property_id and p.owner_id = auth.uid()
    )
  );

create policy "Owners can accept/decline or bidders can withdraw"
  on public.bids for update
  using (
    auth.uid() = bidder_id
    or exists (
      select 1 from public.properties p
      where p.id = bids.property_id and p.owner_id = auth.uid()
    )
  );

-- 6. Storage Buckets (run in Supabase Dashboard or SQL)
insert into storage.buckets (id, name, public) values ('property-images', 'property-images', true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('verification-docs', 'verification-docs', false) on conflict do nothing;

-- Enable Realtime on bids
alter publication supabase_realtime add table public.bids;
