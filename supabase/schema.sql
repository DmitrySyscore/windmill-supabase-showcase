-- Schema for the Windmill + Supabase showcase prototype.
-- Run it in Supabase Studio -> SQL Editor (or via `supabase db push`).

create extension if not exists "pgcrypto";

create table if not exists public.feedback (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  -- what the user types into the Windmill form
  name        text not null,
  email       text,
  category    text not null default 'other'
              check (category in ('bug', 'feature', 'question', 'other')),
  rating      smallint not null check (rating between 1 and 5),
  message     text not null,
  subscribe   boolean not null default false,

  -- what the pipeline sets
  status      text not null default 'new'
              check (status in ('new', 'in_review', 'resolved', 'spam')),
  priority    text not null default 'normal'
              check (priority in ('low', 'normal', 'high')),
  source      text not null default 'windmill',
  metadata    jsonb not null default '{}'::jsonb
);

create index if not exists feedback_created_at_idx on public.feedback (created_at desc);
create index if not exists feedback_status_idx     on public.feedback (status);
create index if not exists feedback_category_idx   on public.feedback (category);

-- keep updated_at in sync automatically
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists feedback_set_updated_at on public.feedback;
create trigger feedback_set_updated_at
  before update on public.feedback
  for each row execute function public.set_updated_at();

-- Aggregate for a dashboard
create or replace view public.feedback_stats as
select
  category,
  status,
  count(*)                    as total,
  round(avg(rating)::numeric, 2) as avg_rating,
  max(created_at)             as last_at
from public.feedback
group by category, status;

-- RLS is on and there are no policies: access only via the service_role key,
-- which lives in the Windmill resource and is never exposed to users.
alter table public.feedback enable row level security;
