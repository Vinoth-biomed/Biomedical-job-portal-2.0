-- BioMed CareerHub 6.0 additive schema extension.
-- Safe to apply after 001_init.sql. Does not drop or rewrite existing profile,
-- job, application, or storage records.

alter table public.jobs
  add column if not exists category text,
  add column if not exists job_type text,
  add column if not exists experience_level text,
  add column if not exists remote_type text,
  add column if not exists region text,
  add column if not exists salary_min numeric,
  add column if not exists salary_max numeric,
  add column if not exists salary_currency text,
  add column if not exists company_website text,
  add column if not exists is_verified boolean not null default false,
  add column if not exists status text not null default 'published',
  add column if not exists expires_at timestamptz,
  add column if not exists updated_at timestamptz not null default now();

alter table public.jobs
  drop constraint if exists jobs_status_check;
alter table public.jobs
  add constraint jobs_status_check
  check (status in ('draft','published','expired','closed'));

create index if not exists jobs_status_posted_idx
  on public.jobs(status, posted_at desc);
create index if not exists jobs_country_status_idx
  on public.jobs(country, status);
create index if not exists jobs_category_status_idx
  on public.jobs(category, status);
create index if not exists jobs_title_lower_idx
  on public.jobs(lower(title));

-- Roles are assigned by a trusted administrator through the Supabase SQL editor.
create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','employer')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  );
$$;

revoke all on function public.has_role(uuid,text) from public;
grant execute on function public.has_role(uuid,text) to authenticated;

drop policy if exists "jobs readable by signed-in users" on public.jobs;
drop policy if exists "jobs_public_read_published" on public.jobs;
drop policy if exists "jobs_admin_manage" on public.jobs;
create policy "jobs_public_read_published"
  on public.jobs for select to anon, authenticated
  using (status = 'published' or public.has_role(auth.uid(),'admin'));
create policy "jobs_admin_manage"
  on public.jobs for all to authenticated
  using (public.has_role(auth.uid(),'admin'))
  with check (public.has_role(auth.uid(),'admin'));
grant select on public.jobs to anon, authenticated;
grant insert, update, delete on public.jobs to authenticated;

drop policy if exists "user_roles_read_own_or_admin" on public.user_roles;
drop policy if exists "user_roles_admin_manage" on public.user_roles;
create policy "user_roles_read_own_or_admin"
  on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "user_roles_admin_manage"
  on public.user_roles for all to authenticated
  using (public.has_role(auth.uid(),'admin'))
  with check (public.has_role(auth.uid(),'admin'));

create table if not exists public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, job_id)
);
alter table public.saved_jobs enable row level security;
drop policy if exists "saved_jobs_owner_access" on public.saved_jobs;
create policy "saved_jobs_owner_access"
  on public.saved_jobs for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
grant select, insert, update, delete on public.saved_jobs to authenticated;

create table if not exists public.job_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  keywords text not null,
  country text,
  category text,
  frequency text not null default 'daily'
    check (frequency in ('daily','weekly')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.job_alerts enable row level security;
drop policy if exists "job_alerts_owner_access" on public.job_alerts;
create policy "job_alerts_owner_access"
  on public.job_alerts for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
grant select, insert, update, delete on public.job_alerts to authenticated;

create table if not exists public.job_ingestion_runs (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  status text not null default 'running'
    check (status in ('running','success','partial','failed')),
  fetched_count integer not null default 0,
  upserted_count integer not null default 0,
  error_message text,
  metadata jsonb not null default '{}'::jsonb
);
alter table public.job_ingestion_runs enable row level security;
-- No anon/authenticated policies: only trusted service-role functions can write/read.
