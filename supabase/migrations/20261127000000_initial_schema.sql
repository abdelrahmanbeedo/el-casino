-- EL-CASINO initial schema
-- Social prediction league: private groups, per-group virtual wallets, bets and wagers.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null unique,
  avatar text,
  created_at timestamptz not null default now()
);

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  code text not null unique,
  owner_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  unique (group_id, user_id)
);

create table if not exists public.group_wallets (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  balance integer not null default 1000 check (balance >= 0),
  total_won integer not null default 0,
  total_lost integer not null default 0,
  unique (group_id, user_id)
);

create table if not exists public.bets (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups on delete cascade,
  creator_id uuid not null references auth.users on delete cascade,
  title text not null,
  description text,
  type text not null check (type in ('yes_no', 'over_under', 'multiple_choice')),
  status text not null default 'active' check (status in ('active', 'resolved', 'cancelled')),
  outcomes jsonb not null default '[]'::jsonb,
  odds jsonb not null default '[]'::jsonb,
  min_wager integer not null default 10,
  max_wager integer not null default 1000,
  closes_at timestamptz not null,
  resolution_deadline timestamptz not null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table if not exists public.wagers (
  id uuid primary key default gen_random_uuid(),
  bet_id uuid not null references public.bets on delete cascade,
  group_id uuid not null references public.groups on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  outcome text not null,
  amount integer not null check (amount > 0),
  potential_payout integer not null,
  status text not null default 'pending' check (status in ('pending', 'won', 'lost', 'refunded')),
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  type text not null check (type in ('initial', 'wager', 'win', 'refund')),
  amount integer not null,
  balance_before integer not null,
  balance_after integer not null,
  bet_id uuid references public.bets on delete set null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  type text not null check (type in ('bet_placed','bet_won','bet_lost','bet_resolved','group_invited','system')),
  title text not null,
  message text not null,
  reference_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.is_group_member(group_uuid uuid)
returns boolean
language sql
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from public.group_members
    where group_id = group_uuid and user_id = auth.uid()
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'username', ''),
      split_part(coalesce(new.email, 'player'), '@', 1) || '_' || substr(replace(new.id::text, '-', ''), 1, 6)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_new_user on auth.users;
create trigger on_new_user
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.ensure_group_owner()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  insert into public.group_members (group_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict (group_id, user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_group_create on public.groups;
create trigger on_group_create
  after insert on public.groups
  for each row execute function public.ensure_group_owner();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_wallets enable row level security;
alter table public.bets enable row level security;
alter table public.wagers enable row level security;
alter table public.transactions enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);

drop policy if exists "Members can view member profiles" on public.profiles;
create policy "Members can view member profiles" on public.profiles for select using (
  exists (
    select 1 from public.group_members m
    where m.user_id = profiles.id and public.is_group_member(m.group_id)
  )
);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Groups are viewable by members" on public.groups;
create policy "Groups are viewable by members" on public.groups for select using (public.is_group_member(id));

drop policy if exists "Users can create groups" on public.groups;
create policy "Users can create groups" on public.groups for insert with check (auth.uid() = owner_id);

drop policy if exists "Owners can manage group" on public.groups;
create policy "Owners can manage group" on public.groups for all using (auth.uid() = owner_id);

drop policy if exists "Members can view group members" on public.group_members;
create policy "Members can view group members" on public.group_members for select using (
  auth.uid() = user_id or public.is_group_member(group_id)
);

drop policy if exists "Users can join groups" on public.group_members;
create policy "Users can join groups" on public.group_members for insert with check (auth.uid() = user_id);

drop policy if exists "Owners can manage membership" on public.group_members;
create policy "Owners can manage membership" on public.group_members for all using (
  exists (select 1 from public.groups g where g.id = group_id and g.owner_id = auth.uid())
);

drop policy if exists "Members can view wallets" on public.group_wallets;
create policy "Members can view wallets" on public.group_wallets for select using (public.is_group_member(group_id));

drop policy if exists "Users can create own wallet" on public.group_wallets;
create policy "Users can create own wallet" on public.group_wallets for insert with check (auth.uid() = user_id and public.is_group_member(group_id));

drop policy if exists "Users can update own wallet" on public.group_wallets;
create policy "Users can update own wallet" on public.group_wallets for update using (auth.uid() = user_id);

drop policy if exists "Group members can view bets" on public.bets;
create policy "Group members can view bets" on public.bets for select using (public.is_group_member(group_id));

drop policy if exists "Members can create bets" on public.bets;
create policy "Members can create bets" on public.bets for insert with check (
  auth.uid() = creator_id and public.is_group_member(group_id)
);

drop policy if exists "Creators can manage bets" on public.bets;
create policy "Creators can manage bets" on public.bets for all using (auth.uid() = creator_id);

drop policy if exists "Group members can view wagers" on public.wagers;
create policy "Group members can view wagers" on public.wagers for select using (public.is_group_member(group_id));

drop policy if exists "Users can create own wagers" on public.wagers;
create policy "Users can create own wagers" on public.wagers for insert with check (auth.uid() = user_id);

drop policy if exists "Users can view own transactions" on public.transactions;
create policy "Users can view own transactions" on public.transactions for select using (auth.uid() = user_id);

drop policy if exists "Users can create own transactions" on public.transactions;
create policy "Users can create own transactions" on public.transactions for insert with check (auth.uid() = user_id);

drop policy if exists "Users can view own notifications" on public.notifications;
create policy "Users can view own notifications" on public.notifications for select using (auth.uid() = user_id);

drop policy if exists "Users can create own notifications" on public.notifications;
create policy "Users can create own notifications" on public.notifications for insert with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists group_members_user_idx on public.group_members (user_id);
create index if not exists group_members_group_idx on public.group_members (group_id);
create index if not exists group_wallets_user_idx on public.group_wallets (user_id);
create index if not exists group_wallets_group_idx on public.group_wallets (group_id);
create index if not exists bets_group_idx on public.bets (group_id);
create index if not exists wagers_bet_idx on public.wagers (bet_id);
create index if not exists transactions_user_idx on public.transactions (user_id);
