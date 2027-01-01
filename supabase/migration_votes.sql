-- Run once in the Supabase SQL editor (Database > SQL Editor > New query), before turning on
-- VOTES_OPEN in quartz/util/votes.ts. Safe to run twice.
--
-- One vote per account per file. People can add, see and remove their own votes and nobody
-- else's; the site only ever gets totals from vote_counts(), never who voted.

create table if not exists public.votes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  file text not null check (char_length(file) between 1 and 200 and file !~ '\s'),
  created_at timestamptz not null default now(),
  primary key (user_id, file)
);

create index if not exists votes_file_idx on public.votes (file);

alter table public.votes enable row level security;

drop policy if exists "votes are viewable by their owner" on public.votes;
create policy "votes are viewable by their owner"
  on public.votes for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "votes are insertable by their owner" on public.votes;
create policy "votes are insertable by their owner"
  on public.votes for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "votes are deletable by their owner" on public.votes;
create policy "votes are deletable by their owner"
  on public.votes for delete to authenticated
  using (auth.uid() = user_id);

-- Only the file can be filled in: the account and the date are always the real ones, so a vote
-- can't be backdated or moved into this month.
revoke all on public.votes from anon, authenticated;
grant select, delete on public.votes to authenticated;
grant insert (file) on public.votes to authenticated;

-- Totals as { "ECHO-128": [all time, this month], ... }. One object rather than rows, because
-- Supabase stops a list at 1,000 rows.
create or replace function public.vote_counts()
returns jsonb
language sql
stable
security definer set search_path = ''
as $$
  select coalesce(jsonb_object_agg(t.file, jsonb_build_array(t.total, t.month)), '{}'::jsonb)
  from (
    select file,
           count(*) as total,
           count(*) filter (where created_at >= date_trunc('month', now())) as month
    from public.votes
    group by file
  ) t;
$$;

revoke all on function public.vote_counts() from public;
grant execute on function public.vote_counts() to anon, authenticated;
