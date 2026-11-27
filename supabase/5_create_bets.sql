-- Create bets table

create table if not exists public.bets (
  id uuid default uuid_generate_v4() primary key,
  group_id uuid references public.groups on delete cascade not null,
  creator_id uuid references auth.users on delete cascade not null,
  title text not null,
  description text,
  type 'yes_no' | 'over_under' | 'multiple_choice' not null,
  status 'active' | 'resolved' | 'cancelled' not null default 'active',
  outcomes jsonb not null default '[]'::jsonb,
  odds jsonb not null default '[]'::jsonb,
  min_wager integer not null default 10,
  max_wager integer not null default 1000,
  closes_at timestamp with time zone not null,
  resolution_deadline timestamp with time zone not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  resolved_at timestamp with time zone
);

-- Enable RLS
alter table public.bets enable row level security;

-- RLS Policies
create policy "Group members can view bets"
  on public.bets for select
  using (
    exists (
      select 1 from public.group_members
      where group_id = bets.group_id and user_id = auth.uid()
    )
  );

create policy "Owners can manage bets"
  on public.bets for all
  using (auth.uid() = creator_id);