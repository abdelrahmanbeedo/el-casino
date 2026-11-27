-- Create transactions table
-- The source of truth for all currency movements (ledger)

create table if not exists public.transactions (
  id uuid default uuid_generate_v4() primary key,
  group_id uuid references public.groups on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  type 'initial' | 'wager' | 'win' | 'refund' not null,
  amount integer not null,
  balance_before integer not null,
  balance_after integer not null,
  bet_id uuid references public.bets on delete set null,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.transactions enable row level security;

-- RLS Policies
create policy "Users can view own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "System can insert transactions"
  on public.transactions for insert
  with check (true);