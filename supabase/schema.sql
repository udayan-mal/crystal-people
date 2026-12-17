-- Crystal People (Lite) — Supabase Schema
-- One row per monthly performance review: scores (1-5), comment, employee, timestamp.

create extension if not exists "pgcrypto";

create table if not exists public.performance_reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null,
  employee_name text not null,
  department text not null,
  role_title text not null,
  review_month text not null check (review_month ~ '^\d{4}-\d{2}$'),
  output_quality smallint not null check (output_quality between 1 and 5),
  attendance smallint not null check (attendance between 1 and 5),
  teamwork smallint not null check (teamwork between 1 and 5),
  overall_score numeric(3,2) generated always as (
    round((output_quality + attendance + teamwork)::numeric / 3.0, 2)
  ) stored,
  comment text not null check (char_length(trim(comment)) > 0),
  manager_name text not null default 'Ananya Sen',
  created_at timestamptz not null default now(),
  constraint unique_employee_month unique (employee_id, review_month)
);

create index if not exists idx_reviews_employee_month
  on public.performance_reviews (employee_id, review_month desc);

create index if not exists idx_reviews_month_created
  on public.performance_reviews (review_month desc, created_at desc);

-- Prototype RLS: Assignment specifies simple hardcoded login without an auth system.
-- In production, replace these policies with Supabase Auth + role-based claims.
alter table public.performance_reviews enable row level security;

drop policy if exists "Allow prototype read" on public.performance_reviews;
create policy "Allow prototype read"
  on public.performance_reviews
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow prototype insert" on public.performance_reviews;
create policy "Allow prototype insert"
  on public.performance_reviews
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow prototype update" on public.performance_reviews;
create policy "Allow prototype update"
  on public.performance_reviews
  for update
  to anon, authenticated
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.performance_reviews to anon, authenticated;

notify pgrst, 'reload schema';
