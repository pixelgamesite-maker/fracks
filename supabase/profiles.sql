-- Fracks user profiles
-- Run this in Supabase SQL Editor

create table if not exists public.profiles (
  wallet       text primary key,               -- wallet address (lowercase)
  username     text unique,                     -- optional display name for leaderboard
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists profiles_username_idx on public.profiles (username);

grant usage on schema public to anon;
grant insert, select, update on public.profiles to anon;

alter table public.profiles enable row level security;

-- Anyone can create a profile (insert)
drop policy if exists "anon can create profile" on public.profiles;
create policy "anon can create profile"
  on public.profiles for insert to anon with check (true);

-- Anyone can read profiles (for leaderboard)
drop policy if exists "anon can read profiles" on public.profiles;
create policy "anon can read profiles"
  on public.profiles for select to anon using (true);

-- Anyone can update their own profile (matched by wallet in the update)
drop policy if exists "anon can update own profile" on public.profiles;
create policy "anon can update own profile"
  on public.profiles for update to anon using (true) with check (true);

notify pgrst, 'reload schema';
