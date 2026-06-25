create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'user' check (role in ('user','admin')),
  plan text not null default 'free' check (plan in ('free','pro')),
  created_at timestamptz not null default now()
);

create table if not exists public.files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  original_name text not null,
  storage_path text,
  result_path text,
  tool_type text not null,
  original_size bigint,
  result_size bigint,
  status text not null default 'completed',
  error_message text,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.usage_limits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  date date not null,
  files_processed integer not null default 0,
  total_size_processed bigint not null default 0,
  created_at timestamptz not null default now(),
  unique(user_id, date)
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  provider text not null default 'stripe',
  provider_customer_id text,
  provider_subscription_id text unique,
  stripe_customer_id text,
  stripe_subscription_id text unique,
  stripe_price_id text,
  plan text not null,
  status text not null,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.stripe_events (
  id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  amount integer not null,
  currency text not null default 'eur',
  status text not null,
  provider text not null default 'stripe',
  provider_payment_id text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  session_id text,
  event_type text not null,
  page_path text,
  tool_type text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.processing_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  file_id uuid references public.files(id) on delete cascade,
  tool_type text not null,
  status text not null default 'queued',
  progress integer not null default 0,
  started_at timestamptz,
  completed_at timestamptz,
  error_message text
);

alter table public.profiles enable row level security;
alter table public.files enable row level security;
alter table public.usage_limits enable row level security;
alter table public.subscriptions enable row level security;
alter table public.stripe_events enable row level security;
alter table public.payments enable row level security;
alter table public.analytics_events enable row level security;
alter table public.processing_jobs enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create policy "profiles own select" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles own update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role <> 'admin');
create policy "files own access" on public.files for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "usage own access" on public.usage_limits for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "subscriptions own select" on public.subscriptions for select using (user_id = auth.uid() or public.is_admin());
create policy "stripe events admin select" on public.stripe_events for select using (public.is_admin());
create policy "payments own select" on public.payments for select using (user_id = auth.uid() or public.is_admin());
create policy "analytics insert" on public.analytics_events for insert with check (true);
create policy "analytics admin select" on public.analytics_events for select using (public.is_admin());
create policy "jobs own access" on public.processing_jobs for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
