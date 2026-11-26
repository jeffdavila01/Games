-- Run once in the Supabase SQL Editor. Safe to rerun. Does not delete existing saves.
create table if not exists public.life_empire_saves (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision integer not null default 1 check (revision > 0),
 state jsonb not null check (jsonb_typeof(state) = 'object' and octet_length(state::text) <= 1000000),
 previous_state jsonb,
 updated_at timestamptz not null default now()
);
alter table public.life_empire_saves enable row level security;
revoke all on public.life_empire_saves from public, anon, authenticated;
grant select, insert, update on public.life_empire_saves to authenticated;
drop policy if exists "Read own game" on public.life_empire_saves;
create policy "Read own game" on public.life_empire_saves for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Create own game" on public.life_empire_saves;
create policy "Create own game" on public.life_empire_saves for insert to authenticated with check ((select auth.uid()) = user_id and revision = 1);
drop policy if exists "Update own game" on public.life_empire_saves;
create policy "Update own game" on public.life_empire_saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create or replace function public.life_empire_backup() returns trigger language plpgsql set search_path = '' as $$
begin
 if new.user_id <> old.user_id or new.revision <> old.revision + 1 then raise exception 'Invalid save revision'; end if;
 new.previous_state := old.state;
 new.updated_at := now();
 return new;
end; $$;
drop trigger if exists life_empire_backup_update on public.life_empire_saves;
create trigger life_empire_backup_update before update on public.life_empire_saves for each row execute function public.life_empire_backup();
