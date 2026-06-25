alter table public.profiles
  add column if not exists plan text not null default 'free';

alter table public.profiles
  drop constraint if exists profiles_plan_check;

alter table public.profiles
  add constraint profiles_plan_check check (plan in ('free','pro'));

alter table public.subscriptions
  add column if not exists stripe_customer_id text,
  add column if not exists stripe_subscription_id text,
  add column if not exists stripe_price_id text,
  add column if not exists updated_at timestamptz not null default now();

update public.subscriptions
set
  stripe_customer_id = coalesce(stripe_customer_id, provider_customer_id),
  stripe_subscription_id = coalesce(stripe_subscription_id, provider_subscription_id),
  updated_at = coalesce(updated_at, created_at, now())
where provider = 'stripe';

create unique index if not exists subscriptions_stripe_subscription_id_key
  on public.subscriptions(stripe_subscription_id)
  where stripe_subscription_id is not null;

create index if not exists subscriptions_user_provider_updated_idx
  on public.subscriptions(user_id, provider, updated_at desc);

create table if not exists public.stripe_events (
  id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);

alter table public.stripe_events enable row level security;

drop policy if exists "stripe events admin select" on public.stripe_events;
create policy "stripe events admin select"
  on public.stripe_events for select
  using (public.is_admin());
