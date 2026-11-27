-- Create wagers table
-- Records every wager placed by users

create table if not exists public.wagers (
  id uuid default uuid_generate_v4() primary key,
  bet_id uuid references public.bets on delete cascade not null,
  group_id uuid references public.groups on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  outcome text not null,
  amount integer not null,
  potential_payout integer not null,
  status 'pending' | 'won' | 'lost' | 'refunded' not null default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.wagers enable row level security;

-- RLS Policies
create policy "Group members can view wagers"
  on public.wagers for select
  using (
    exists (
      select 1 from public.group_members
      where group_id = wagers.group_id and user_id = auth.uid()
    )
  );

create policy "Users can create own wagers"
  on public.wagers for insert
  with check (auth.uid() = user_id);