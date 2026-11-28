-- jsonb subscripts require an integer; ordinality returns bigint.
create or replace function public.place_wager(
  p_bet_id uuid,
  p_outcome text,
  p_amount integer
) returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_bet public.bets%rowtype;
  v_wallet public.group_wallets%rowtype;
  v_outcome_index bigint;
  v_odds numeric;
  v_payout integer;
  v_balance_after integer;
  v_wager_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  if p_amount is null or p_amount <= 0 then
    raise exception 'Enter a valid wager amount';
  end if;

  select * into v_bet from public.bets where id = p_bet_id for update;
  if not found then
    raise exception 'Bet not found';
  end if;
  if v_bet.status <> 'active' or now() >= v_bet.closes_at then
    raise exception 'Betting is closed for this bet';
  end if;
  if not public.is_group_member(v_bet.group_id) then
    raise exception 'Join this group to place a bet';
  end if;

  select ord into v_outcome_index
  from jsonb_array_elements_text(v_bet.outcomes) with ordinality as o(value, ord)
  where o.value = p_outcome;
  if v_outcome_index is null then
    raise exception 'Pick a valid outcome';
  end if;

  v_odds := (v_bet.odds -> (v_outcome_index - 1)::int)::text::numeric;
  if v_odds is null or v_odds <= 0 then
    raise exception 'This bet has invalid odds';
  end if;

  select * into v_wallet
  from public.group_wallets
  where group_id = v_bet.group_id and user_id = auth.uid()
  for update;
  if not found then
    raise exception 'Join this group to place a bet';
  end if;
  if p_amount < v_bet.min_wager or p_amount > v_bet.max_wager then
    raise exception 'Wager must be between % and % coins', v_bet.min_wager, v_bet.max_wager;
  end if;
  if p_amount > v_wallet.balance then
    raise exception 'Not enough coins in this group';
  end if;

  v_payout := round(p_amount * v_odds)::integer;
  v_balance_after := v_wallet.balance - p_amount;

  update public.group_wallets set balance = v_balance_after where id = v_wallet.id;

  insert into public.wagers (bet_id, group_id, user_id, outcome, amount, potential_payout, status)
  values (p_bet_id, v_bet.group_id, auth.uid(), p_outcome, p_amount, v_payout, 'pending')
  returning id into v_wager_id;

  insert into public.transactions (
    group_id, user_id, type, amount, balance_before, balance_after, bet_id, description
  )
  values (
    v_bet.group_id, auth.uid(), 'wager', -p_amount,
    v_wallet.balance, v_balance_after, p_bet_id,
    format('Wager: %s', v_bet.title)
  );

  return jsonb_build_object(
    'wager_id', v_wager_id,
    'balance', v_balance_after,
    'potential_payout', v_payout
  );
end;
$$;

revoke all on function public.place_wager(uuid, text, integer) from public, anon;
grant execute on function public.place_wager(uuid, text, integer) to authenticated, service_role;
