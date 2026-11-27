-- Create group_members table

create table if not exists public.group_members (
  id uuid default uuid_generate_v4() primary key,
  group_id uuid references public.groups on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  role 'owner' | 'member' not null default 'member',
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (group_id, user_id)
);

-- Enable RLS
alter table public.group_members enable row level security;

-- RLS Policies
create policy "Members can view group"
  on public.group_members for select
  using (auth.uid() = user_id or auth.uid() in (select owner_id from public.groups where id = group_id));

create policy "Owners can manage membership"
  on public.group_members for all
  using (auth.uid() in (select owner_id from public.groups where id = group_id));