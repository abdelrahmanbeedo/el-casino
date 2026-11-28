-- Supabase default privileges grant EXECUTE on new functions to anon.
-- Remove it so only signed-in users can reach the settlement RPCs.

revoke all on function public.place_wager(uuid, text, integer) from public, anon;
revoke all on function public.resolve_bet(uuid, text, boolean) from public, anon;

grant execute on function public.place_wager(uuid, text, integer) to authenticated, service_role;
grant execute on function public.resolve_bet(uuid, text, boolean) to authenticated, service_role;
