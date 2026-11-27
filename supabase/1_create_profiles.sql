-- Create profiles table
-- Stores user profile information and initial balance per group

create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  username text unique not null,
  avatar text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  -- Note: balance is group-specific, stored in group_wallets, not here
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Create profiles on signup trigger
create or replace function public.handle_new_user()
returns trigger language plpgsql as
$$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.username, 'user_' || to_char(new.id, 'FM000000')));
  return new;
end;
$$;

create trigger on_new_user
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS Policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);