-- Red Spider Routemap: initial schema
-- Paste into Supabase SQL editor, or run via supabase CLI.

create extension if not exists "pgcrypto";

-- Profiles: one row per auth user, with role
create table if not exists public.profile (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'climber' check (role in ('climber','setter')),
  created_at timestamptz not null default now()
);

-- Wall resets: only one is "current" at a time
create table if not exists public.wall_reset (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_by uuid references public.profile(id)
);

create unique index if not exists one_current_reset
  on public.wall_reset ((ended_at is null))
  where ended_at is null;

-- Routes belong to a wall_reset
create table if not exists public.route (
  id uuid primary key default gen_random_uuid(),
  reset_id uuid not null references public.wall_reset(id) on delete cascade,
  number int not null check (number > 0),
  colour text not null,
  hex text,
  grade text,
  notes text,
  photo_path text,
  created_at timestamptz not null default now(),
  unique (reset_id, number)
);

create index if not exists route_reset_idx on public.route(reset_id, number);

-- Ticks: one per user per route, status cycles through attempted/sent
create table if not exists public.tick (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profile(id) on delete cascade,
  route_id uuid not null references public.route(id) on delete cascade,
  status text not null check (status in ('attempted','sent')),
  ticked_at timestamptz not null default now(),
  unique (user_id, route_id)
);

create index if not exists tick_route_idx on public.tick(route_id);
create index if not exists tick_user_idx on public.tick(user_id);

-- Helper: is current user a setter?
create or replace function public.is_setter() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profile where id = auth.uid() and role = 'setter');
$$;

-- Auto-create profile on signup
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profile (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email,'@',1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profile enable row level security;
alter table public.wall_reset enable row level security;
alter table public.route enable row level security;
alter table public.tick enable row level security;

-- profile: everyone signed-in reads; users update their own display_name; role only changed by setter (or via SQL)
drop policy if exists profile_read on public.profile;
create policy profile_read on public.profile for select to authenticated using (true);

drop policy if exists profile_update_self on public.profile;
create policy profile_update_self on public.profile for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profile where id = auth.uid()));

-- wall_reset: everyone reads; setters write
drop policy if exists reset_read on public.wall_reset;
create policy reset_read on public.wall_reset for select to authenticated using (true);

drop policy if exists reset_write on public.wall_reset;
create policy reset_write on public.wall_reset for all to authenticated
  using (public.is_setter()) with check (public.is_setter());

-- route: everyone reads; setters write
drop policy if exists route_read on public.route;
create policy route_read on public.route for select to authenticated using (true);

drop policy if exists route_write on public.route;
create policy route_write on public.route for all to authenticated
  using (public.is_setter()) with check (public.is_setter());

-- tick: everyone reads (for leaderboards); users manage their own
drop policy if exists tick_read on public.tick;
create policy tick_read on public.tick for select to authenticated using (true);

drop policy if exists tick_write_own on public.tick;
create policy tick_write_own on public.tick for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Storage bucket for route photos (public read)
insert into storage.buckets (id, name, public)
values ('route-photos','route-photos', true)
on conflict (id) do nothing;

drop policy if exists "route photos public read" on storage.objects;
create policy "route photos public read" on storage.objects for select
  using (bucket_id = 'route-photos');

drop policy if exists "route photos setter write" on storage.objects;
create policy "route photos setter write" on storage.objects for insert to authenticated
  with check (bucket_id = 'route-photos' and public.is_setter());

drop policy if exists "route photos setter update" on storage.objects;
create policy "route photos setter update" on storage.objects for update to authenticated
  using (bucket_id = 'route-photos' and public.is_setter());

drop policy if exists "route photos setter delete" on storage.objects;
create policy "route photos setter delete" on storage.objects for delete to authenticated
  using (bucket_id = 'route-photos' and public.is_setter());

-- To bootstrap your first setter, run after signing up:
--   update public.profile set role = 'setter' where display_name = 'YOUR-NAME';
