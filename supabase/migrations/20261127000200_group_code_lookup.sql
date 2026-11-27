-- Allow authenticated users to resolve an invite code without exposing all groups.
create or replace function public.find_group_by_code(group_code text)
returns table (
  id uuid,
  name text,
  description text,
  code text,
  owner_id uuid,
  created_at timestamptz
)
language sql
security definer
set search_path = public, auth
as $$
  select id, name, description, code, owner_id, created_at
  from public.groups
  where code = upper(trim(group_code))
  limit 1;
$$;

revoke all on function public.find_group_by_code(text) from public;
grant execute on function public.find_group_by_code(text) to authenticated;
