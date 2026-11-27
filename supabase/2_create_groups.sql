-- Create groups table

create table if not exists public.groups (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  code text unique not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  owner_id uuid references auth.users on delete cascade not null
);

-- Enable RLS
alter table public.groups enable row level security;

-- RLS Policies
create policy "Groups are viewable by members"
  on public.groups for select
  using (
    exists (
      select 1 from public.group_members
      where group_id = id and user_id = auth.uid()
    )
  );

create policy "Owners can manage group"
  on public.groups for all
  using (auth.uid() = owner_id);

-- Insert default groups trigger
create or replace function public.ensure_group_owner()
returns trigger language plpgsql as
$$
begin
  -- Owner is automatically a member
  insert into public.group_members (group_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict (group_id, user_id) do nothing;
  return new;
end;
$$;

create trigger on_group_create
  after insert on public.groups
  for each row execute function public.ensure_group_owner();