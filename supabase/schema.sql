-- Fracks whitelist applications
-- Run this in Supabase SQL Editor (replaces the old fracks table)

drop table if exists public.fracks;

create table if not exists public.fracks (
  id           bigserial primary key,
  wallet       text not null unique,          -- one application per wallet
  x_handle     text not null,
  comment_url  text,                          -- "Comment and tag 2 frens" task
  quote_url    text,                          -- "Quote the post" task
  ref_code     text not null,                 -- applicant's own referral code
  referred_by  text,                          -- code of whoever referred them
  created_at   timestamptz not null default now()
);

create index if not exists fracks_referred_by_idx on public.fracks (referred_by);
create index if not exists fracks_ref_code_idx    on public.fracks (ref_code);

grant usage on schema public to anon;
grant insert, select on public.fracks to anon;
grant usage, select on sequence public.fracks_id_seq to anon;

alter table public.fracks enable row level security;

drop policy if exists "anon can apply" on public.fracks;
create policy "anon can apply"
  on public.fracks for insert to anon with check (true);

drop policy if exists "anon can read for counting" on public.fracks;
create policy "anon can read for counting"
  on public.fracks for select to anon using (true);

notify pgrst, 'reload schema';
