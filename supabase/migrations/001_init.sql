create extension if not exists pgcrypto;
create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text, country text, education text, experience_years int default 0,
 skills text, linkedin_url text, website_url text, cv_path text,
 created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists public.jobs(
 id uuid primary key default gen_random_uuid(),
 source text not null, external_id text not null, title text not null,
 company text, country text, location text, description text,
 requirements text, salary text, posted_at timestamptz, deadline timestamptz,
 source_url text not null, apply_url text, created_at timestamptz default now(),
 unique(source,external_id)
);
create table if not exists public.applications(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 job_id uuid not null references public.jobs(id) on delete cascade,
 status text not null default 'Applied' check(status in ('Saved','Applied','Under review','Shortlisted','Interview','Rejected','Selected')),
 applied_at timestamptz default now(), notes text, unique(user_id,job_id)
);
alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
create policy "profile owner read" on public.profiles for select to authenticated using(id=auth.uid());
create policy "profile owner insert" on public.profiles for insert to authenticated with check(id=auth.uid());
create policy "profile owner update" on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy "jobs readable by signed-in users" on public.jobs for select to authenticated using(true);
create policy "application owner read" on public.applications for select to authenticated using(user_id=auth.uid());
create policy "application owner insert" on public.applications for insert to authenticated with check(user_id=auth.uid());
create policy "application owner update" on public.applications for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('cv-private','cv-private',false,8388608,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict(id) do nothing;
create policy "CV owner read" on storage.objects for select to authenticated using(bucket_id='cv-private' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "CV owner upload" on storage.objects for insert to authenticated with check(bucket_id='cv-private' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "CV owner update" on storage.objects for update to authenticated using(bucket_id='cv-private' and (storage.foldername(name))[1]=auth.uid()::text) with check(bucket_id='cv-private' and (storage.foldername(name))[1]=auth.uid()::text);
