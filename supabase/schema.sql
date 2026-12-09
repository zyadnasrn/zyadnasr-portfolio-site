-- ============================================================================
-- ZYAD NASR Portfolio — Supabase PostgreSQL Schema & RLS Security Policies
-- Run this in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Site Settings (singleton configuration for hero, buttons, theme, sections)
create table if not exists public.site_settings (
  id text primary key default 'default',
  config jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Projects (editable, ordered, toggleable visibility)
create table if not exists public.projects (
  id text primary key,
  sort_order integer not null default 0,
  visible boolean not null default true,
  name text not null,
  category text not null,
  description text not null,
  role text not null,
  stack jsonb not null default '[]'::jsonb,
  outcome text not null,
  live_url text,
  source_url text,
  image text,
  visual_type text not null default 'architecture',
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_sort on public.projects (sort_order asc);

-- 3. Analytics Events (Meta Ads, UTM attribution, platform detection, click heatmap)
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('pageview', 'click', 'scroll', 'conversion')),
  session_id text not null,
  path text not null default '/',
  platform text not null default 'Direct',
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  fbclid text,
  gclid text,
  ttclid text,
  device_type text not null default 'desktop',
  viewport_w integer,
  viewport_h integer,
  element_tag text,
  element_text text,
  element_href text,
  click_x_pct numeric(5,2),
  click_y_pct numeric(5,2),
  scroll_depth integer,
  user_agent text,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_created_at on public.analytics_events (created_at desc);
create index if not exists idx_analytics_platform on public.analytics_events (platform);
create index if not exists idx_analytics_campaign on public.analytics_events (utm_campaign);
create index if not exists idx_analytics_event_type on public.analytics_events (event_type);

-- 4. Contact Inquiries
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  platform text,
  utm_campaign text,
  fbclid text,
  created_at timestamptz not null default now()
);

create index if not exists idx_inquiries_created_at on public.inquiries (created_at desc);

-- 5. Admin Security & Audit Logs
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  actor_ip_hash text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_created_at on public.admin_audit_logs (created_at desc);

-- ============================================================================
-- Row Level Security (RLS)
-- Public anon key can never read analytics, inquiries, or audit logs.
-- All admin operations use SUPABASE_SERVICE_ROLE_KEY strictly on the server.
-- ============================================================================

alter table public.site_settings enable row level security;
alter table public.projects enable row level security;
alter table public.analytics_events enable row level security;
alter table public.inquiries enable row level security;
alter table public.admin_audit_logs enable row level security;

drop policy if exists "Public can read site_settings" on public.site_settings;
create policy "Public can read site_settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read visible projects" on public.projects;
create policy "Public can read visible projects"
  on public.projects for select
  to anon, authenticated
  using (visible = true);

drop policy if exists "Public can insert analytics_events" on public.analytics_events;
create policy "Public can insert analytics_events"
  on public.analytics_events for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Public can insert inquiries" on public.inquiries;
create policy "Public can insert inquiries"
  on public.inquiries for insert
  to anon, authenticated
  with check (true);
