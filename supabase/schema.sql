-- SANVI INFRA PROJECTS — Production Supabase Schema & RLS Policies
-- Run in Supabase SQL Editor. Never expose service_role keys in the frontend.

create extension if not exists "pgcrypto";

-- 1. Admin Role Registry (map Supabase Auth user UUIDs allowed to write data)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create or replace function public.is_sanvi_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- 2. Projects Master Table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  subtitle text not null default '',
  location text not null,
  survey_numbers text not null,
  layout_type text not null,
  approval_summary text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Live Plot Availability, Pricing & Dimensions Overlay
create table if not exists public.plots (
  id uuid primary key default gen_random_uuid(),
  project_slug text not null,
  plot_id text not null,
  plot_number text not null,
  block text,
  area text,
  dimensions text,
  facing text,
  status text not null default 'Not Updated' check (
    status in ('Not Updated', 'Available', 'Reserved', 'Sold')
  ),
  price text,
  description text,
  updated_at timestamptz not null default now(),
  unique (project_slug, plot_id)
);

-- 4. Project-Specific Approval & Supporting Documents
create table if not exists public.project_documents (
  id uuid primary key default gen_random_uuid(),
  project_slug text not null,
  doc_type text not null check (
    doc_type in ('Layout Drawing', 'DTCP', 'HMDA', 'RERA', 'Supporting')
  ),
  title text not null,
  reference_number text,
  file_url text not null,
  mime_type text not null default 'application/pdf',
  verified boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

-- 5. Real Projects Gallery (Completed Homes, Before/After, Construction Progress)
create table if not exists public.project_gallery (
  id uuid primary key default gen_random_uuid(),
  project_slug text,
  category text not null check (
    category in ('completed', 'before_after', 'progress')
  ),
  title text not null,
  location text not null,
  description text not null,
  image_url text not null,
  before_image_url text,
  captured_date text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. Properties Directory & Customer Enquiries (Preserved Existing Tables)
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null check (
    category in (
      'Residential Plots',
      'Commercial Properties',
      'Open Plots',
      'Residential Projects'
    )
  ),
  location text not null,
  corridor text not null default 'Hyderabad, Telangana',
  price_label text not null,
  size_label text not null,
  available_plot_sizes jsonb not null default '[]'::jsonb,
  approval_status text not null default 'Verification Pending' check (
    approval_status in ('Verified Approved', 'Verification Pending')
  ),
  verified_approvals jsonb not null default '[]'::jsonb,
  approval_note text,
  is_demo boolean not null default false,
  short_summary text not null,
  description text not null,
  highlights jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  property_id text,
  property_name text,
  interest_type text not null,
  message text not null,
  status text not null default 'New',
  created_at timestamptz not null default now()
);

-- Enable RLS across all tables
alter table public.admin_users enable row level security;
alter table public.projects enable row level security;
alter table public.plots enable row level security;
alter table public.project_documents enable row level security;
alter table public.project_gallery enable row level security;
alter table public.properties enable row level security;
alter table public.enquiries enable row level security;

-- Public Read-Only Policies (Customers NEVER gain write access to plots/projects)
drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects for select using (published = true);

drop policy if exists "Public can read plots" on public.plots;
create policy "Public can read plots"
  on public.plots for select using (true);

drop policy if exists "Public can read project documents" on public.project_documents;
create policy "Public can read project documents"
  on public.project_documents for select using (true);

drop policy if exists "Public can read published gallery" on public.project_gallery;
create policy "Public can read published gallery"
  on public.project_gallery for select using (published = true);

drop policy if exists "Public can read properties" on public.properties;
create policy "Public can read properties"
  on public.properties for select using (true);

-- Customers can only submit enquiries
drop policy if exists "Public can submit enquiries" on public.enquiries;
create policy "Public can submit enquiries"
  on public.enquiries for insert with check (true);

-- Admin Write / Management Policies (Strictly verified via admin_users)
drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects"
  on public.projects for all using (public.is_sanvi_admin()) with check (public.is_sanvi_admin());

drop policy if exists "Admins manage plots" on public.plots;
create policy "Admins manage plots"
  on public.plots for all using (public.is_sanvi_admin()) with check (public.is_sanvi_admin());

drop policy if exists "Admins manage project documents" on public.project_documents;
create policy "Admins manage project documents"
  on public.project_documents for all using (public.is_sanvi_admin()) with check (public.is_sanvi_admin());

drop policy if exists "Admins manage gallery" on public.project_gallery;
create policy "Admins manage gallery"
  on public.project_gallery for all using (public.is_sanvi_admin()) with check (public.is_sanvi_admin());

drop policy if exists "Admins manage properties" on public.properties;
create policy "Admins manage properties"
  on public.properties for all using (public.is_sanvi_admin()) with check (public.is_sanvi_admin());

drop policy if exists "Admins read and update enquiries" on public.enquiries;
create policy "Admins read and update enquiries"
  on public.enquiries for select using (public.is_sanvi_admin());

drop policy if exists "Admins update enquiries status" on public.enquiries;
create policy "Admins update enquiries status"
  on public.enquiries for update using (public.is_sanvi_admin()) with check (public.is_sanvi_admin());

drop policy if exists "Admins can view self in admin_users" on public.admin_users;
create policy "Admins can view self in admin_users"
  on public.admin_users for select using (user_id = auth.uid());

-- Storage bucket for genuine project photos and approval documents
insert into storage.buckets (id, name, public)
values ('sanvi-media', 'sanvi-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view sanvi-media" on storage.objects;
create policy "Public can view sanvi-media"
  on storage.objects for select using (bucket_id = 'sanvi-media');

drop policy if exists "Admins can upload to sanvi-media" on storage.objects;
create policy "Admins can upload to sanvi-media"
  on storage.objects for insert
  with check (bucket_id = 'sanvi-media' and public.is_sanvi_admin());

drop policy if exists "Admins can delete from sanvi-media" on storage.objects;
create policy "Admins can delete from sanvi-media"
  on storage.objects for delete
  using (bucket_id = 'sanvi-media' and public.is_sanvi_admin());
