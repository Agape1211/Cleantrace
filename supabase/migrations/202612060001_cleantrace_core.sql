create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer','organization_member','support_agent','analyst','administrator','super_admin')),
  account_status text not null default 'active' check (account_status in ('active','suspended','pending_deletion')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  status text not null default 'active' check (status in ('active','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('owner','administrator','member','viewer')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table if not exists public.protected_assets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  title text not null,
  description text,
  media_category text not null check (media_category in ('image','video','website_url','social_publication','brand_identity')),
  reference_url text,
  storage_path text,
  ownership_declaration boolean not null default false,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media_fingerprints (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid not null references public.protected_assets(id) on delete cascade,
  algorithm text not null,
  fingerprint text not null,
  metadata jsonb not null default '{}'::jsonb,
  processing_status text not null default 'pending',
  created_at timestamptz not null default now(),
  unique (asset_id, algorithm)
);

create table if not exists public.platforms (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  base_url text,
  discovery_supported boolean not null default false,
  reporting_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.discoveries (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  asset_id uuid references public.protected_assets(id) on delete set null,
  platform_id uuid references public.platforms(id),
  source_url text not null,
  title text,
  discovery_method text not null default 'manual',
  availability_status text not null default 'unknown' check (availability_status in ('accessible','inaccessible','private_or_restricted','removed_or_unavailable','verification_failed','unknown')),
  is_verified boolean not null default false,
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.match_results (
  id uuid primary key default gen_random_uuid(),
  discovery_id uuid not null references public.discoveries(id) on delete cascade,
  asset_id uuid not null references public.protected_assets(id) on delete cascade,
  algorithm text not null,
  score numeric(5,4) not null check (score >= 0 and score <= 1),
  candidate_category text not null check (candidate_category in ('high_similarity','possible_similarity','low_similarity','unverified')),
  verification_status text not null default 'unverified' check (verification_status in ('unverified','confirmed','dismissed')),
  processed_at timestamptz not null default now(),
  unique (discovery_id, asset_id, algorithm)
);

create table if not exists public.removal_cases (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  asset_id uuid references public.protected_assets(id) on delete set null,
  title text not null,
  claim_category text not null,
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  status text not null default 'open' check (status in ('open','under_review','awaiting_authorization','in_progress','submitted','resolved','closed','withdrawn')),
  assigned_to uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.removal_requests (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.removal_cases(id) on delete cascade,
  target_url text not null,
  platform_id uuid references public.platforms(id),
  claim_category text not null,
  legal_basis text,
  evidence jsonb not null default '[]'::jsonb,
  authorization_declared boolean not null default false,
  authorized_at timestamptz,
  submission_channel text,
  status text not null default 'draft' check (status in ('draft','awaiting_authorization','authorized','ready_for_submission','submitted','acknowledged','under_review','action_taken','rejected','withdrawn','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.platform_responses (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.removal_requests(id) on delete cascade,
  response_status text,
  response_text text,
  response_url text,
  received_at timestamptz not null default now()
);

create table if not exists public.case_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.removal_cases(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  event_type text not null,
  customer_visible boolean not null default true,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  consent_type text not null,
  granted boolean not null,
  text_version text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  organization_id uuid references public.organizations(id),
  action text not null,
  resource_type text not null,
  resource_id text,
  metadata jsonb not null default '{}'::jsonb,
  ip_hash text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.monitoring_jobs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  discovery_id uuid references public.discoveries(id) on delete cascade,
  url text not null,
  status text not null default 'pending' check (status in ('pending','running','completed','failed','cancelled')),
  attempts integer not null default 0,
  max_attempts integer not null default 5,
  next_run_at timestamptz not null default now(),
  locked_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.policy_registry (
  id uuid primary key default gen_random_uuid(),
  platform_name text not null,
  complaint_category text not null,
  official_reporting_url text,
  required_evidence text[] not null default '{}',
  jurisdiction text,
  verification_status text not null default 'unverified',
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open','in_progress','resolved','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  plan_name text not null default 'free',
  status text not null default 'active' check (status in ('active','trialing','past_due','cancelled','incomplete')),
  provider text,
  provider_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.usage_records (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  metric text not null,
  quantity integer not null default 0,
  period_start date not null,
  period_end date not null,
  created_at timestamptz not null default now(),
  unique (owner_id, metric, period_start)
);

create index if not exists protected_assets_owner_idx on public.protected_assets(owner_id);
create index if not exists discoveries_owner_idx on public.discoveries(owner_id);
create index if not exists discoveries_url_idx on public.discoveries(source_url);
create index if not exists removal_cases_owner_idx on public.removal_cases(owner_id);
create index if not exists removal_cases_status_idx on public.removal_cases(status);
create index if not exists notifications_user_idx on public.notifications(user_id, read_at);
create index if not exists monitoring_jobs_due_idx on public.monitoring_jobs(status, next_run_at);

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.protected_assets enable row level security;
alter table public.media_fingerprints enable row level security;
alter table public.platforms enable row level security;
alter table public.discoveries enable row level security;
alter table public.match_results enable row level security;
alter table public.removal_cases enable row level security;
alter table public.removal_requests enable row level security;
alter table public.platform_responses enable row level security;
alter table public.case_events enable row level security;
alter table public.consents enable row level security;
alter table public.audit_logs enable row level security;
alter table public.notifications enable row level security;
alter table public.monitoring_jobs enable row level security;
alter table public.policy_registry enable row level security;
alter table public.support_tickets enable row level security;
alter table public.subscriptions enable row level security;
alter table public.usage_records enable row level security;

drop policy if exists "profiles own read" on public.profiles;
drop policy if exists "profiles own update" on public.profiles;
drop policy if exists "protected assets own read" on public.protected_assets;
drop policy if exists "protected assets own insert" on public.protected_assets;
drop policy if exists "protected assets own update" on public.protected_assets;
drop policy if exists "discoveries own read" on public.discoveries;
drop policy if exists "discoveries own insert" on public.discoveries;
drop policy if exists "discovery matches via asset owner" on public.match_results;
drop policy if exists "cases own read" on public.removal_cases;
drop policy if exists "cases own insert" on public.removal_cases;
drop policy if exists "cases own update" on public.removal_cases;
drop policy if exists "removal requests via case owner" on public.removal_requests;
drop policy if exists "case events via case owner" on public.case_events;
drop policy if exists "notifications own read" on public.notifications;
drop policy if exists "notifications own update" on public.notifications;
drop policy if exists "monitoring own read" on public.monitoring_jobs;
drop policy if exists "monitoring own insert" on public.monitoring_jobs;
drop policy if exists "consents own read" on public.consents;
drop policy if exists "consents own insert" on public.consents;
drop policy if exists "tickets own all" on public.support_tickets;
drop policy if exists "subscriptions own read" on public.subscriptions;
drop policy if exists "usage own read" on public.usage_records;
drop policy if exists "platform catalog read" on public.platforms;
drop policy if exists "policy registry read" on public.policy_registry;

create policy "profiles own read" on public.profiles for select using (id = auth.uid());
create policy "profiles own update" on public.profiles for update using (id = auth.uid());
create policy "protected assets own read" on public.protected_assets for select using (owner_id = auth.uid());
create policy "protected assets own insert" on public.protected_assets for insert with check (owner_id = auth.uid());
create policy "protected assets own update" on public.protected_assets for update using (owner_id = auth.uid());
create policy "discoveries own read" on public.discoveries for select using (owner_id = auth.uid());
create policy "discoveries own insert" on public.discoveries for insert with check (owner_id = auth.uid());
create policy "discovery matches via asset owner" on public.match_results for select using (exists (select 1 from public.protected_assets a where a.id = asset_id and a.owner_id = auth.uid()));
create policy "cases own read" on public.removal_cases for select using (owner_id = auth.uid());
create policy "cases own insert" on public.removal_cases for insert with check (owner_id = auth.uid());
create policy "cases own update" on public.removal_cases for update using (owner_id = auth.uid());
create policy "removal requests via case owner" on public.removal_requests for all using (exists (select 1 from public.removal_cases c where c.id = case_id and c.owner_id = auth.uid()));
create policy "case events via case owner" on public.case_events for select using (exists (select 1 from public.removal_cases c where c.id = case_id and c.owner_id = auth.uid()));
create policy "notifications own read" on public.notifications for select using (user_id = auth.uid());
create policy "notifications own update" on public.notifications for update using (user_id = auth.uid());
create policy "monitoring own read" on public.monitoring_jobs for select using (owner_id = auth.uid());
create policy "monitoring own insert" on public.monitoring_jobs for insert with check (owner_id = auth.uid());
create policy "consents own read" on public.consents for select using (user_id = auth.uid());
create policy "consents own insert" on public.consents for insert with check (user_id = auth.uid());
create policy "tickets own all" on public.support_tickets for all using (user_id = auth.uid());
create policy "subscriptions own read" on public.subscriptions for select using (owner_id = auth.uid());
create policy "usage own read" on public.usage_records for select using (owner_id = auth.uid());
create policy "platform catalog read" on public.platforms for select using (true);
create policy "policy registry read" on public.policy_registry for select using (true);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  insert into public.subscriptions (owner_id, plan_name, status)
  values (new.id, 'free', 'active');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

insert into public.platforms (name, slug, discovery_supported) values
  ('Facebook','facebook',false), ('Instagram','instagram',false), ('TikTok','tiktok',false),
  ('YouTube','youtube',false), ('X','x',false), ('Public websites','public-websites',true)
on conflict (slug) do nothing;
