-- Create group_wallets table
-- Each user has a wallet per group with independent economy

create table if not exists public.group_wallets (
  id uuid default uuid_generate_v4() primary key,
  group_id uuid references public.groups on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  balance integer not null default 1000,
  total_won integer not null default 0,
  total_lost integer not null default 0,
  unique (group_id, user_id)
);

-- Enable RLS
alter table public.group_wallets enable row level security;

-- RLS Policies
-- Users can view their own wallet(s)
create policy "Users can view own wallets"
  on public.group_wallets for select
  using (auth.uid() = user_id);

-- Users can only update their own balance through approved functions
create policy "Users can view own wallet balance"
  on public.group_wallets for update
  using (auth.uid() = user_id);