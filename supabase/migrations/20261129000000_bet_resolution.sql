-- Atomic wager placement and bet settlement.
-- All balance changes happen in SECURITY DEFINER functions so clients cannot
-- settle bets or mint coins by calling table APIs directly.

-- Result columns on bets -----------------------------------------------------
alter table public.bets add column if not exists winning_outcome text;
alter table public.bets add column if not exists resolved_by uuid references auth.users (id) on delete set null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'bets_result_check' and conrelid = 'public.bets'::regclass
  ) then
    alter table public.bets add constraint bets_result_check check (
      (status = 'active' and winning_outcome is null and resolved_at is null)
      or (status = 'resolved' and winning_outcome is not null and resolved_at is not null)
      or (status = 'cancelled' and winning_outcome is null and resolved_at is not null)
    );
  end if;
end $$;

-- Losses get their own transaction type so wallet history stays accurate.
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'transactions_type_check' and conrelid = 'public.transactions'::regclass
  ) then
    alter table public.transactions drop constraint transactions_type_check;
  end if;
end $$;

alter table public.transactions add constraint transactions_type_check
  check (type in ('initial', 'wager', 'win', 'loss', 'refund'));

-- Clients may read bets and edit active bet copy, but cannot settle them -----
drop policy if exists "Creators can manage bets" on public.bets;
drop policy if exists "Creators can edit active bets" on public.bets;
create policy "Creators can edit active bets" on public.bets
  for update to authenticated
  using (
    auth.uid() = creator_id
    and status = 'active'
    and public.is_group_member(group_id)
  )
  with check (
    auth.uid() = creator_id
    and status = 'active'
    and winning_outcome is null
    and resolved_at is null
    and public.is_group_member(group_id)
  );

-- Wallets, wagers and transactions are moved only by the RPCs below ---------
drop policy if exists "Users can update own wallet" on public.group_wallets;
drop policy if exists "Users can create own wagers" on public.wagers;
drop policy if exists "Users can create own transactions" on public.transactions;

revoke update, delete on public.group_wallets from anon, authenticated;
revoke insert, update, delete on public.wagers from anon, authenticated;
revoke insert, update, delete on public.transactions from anon, authenticated;

-- Place a wager: validate, debit wallet, store wager and history atomically --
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

revoke all on function public.place_wager(uuid, text, integer) from public;
grant execute on function public.place_wager(uuid, text, integer) to authenticated;

-- Settle a bet: lock the bet and wallets, pay winners, refund on cancel ------
create or replace function public.resolve_bet(
  p_bet_id uuid,
  p_outcome text default null,
  p_cancel boolean default false
) returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_bet public.bets%rowtype;
  v_wager public.wagers%rowtype;
  v_wallet public.group_wallets%rowtype;
  v_status text;
  v_payout integer;
  v_balance_after integer;
  v_winners integer := 0;
  v_losers integer := 0;
  v_refunded integer := 0;
  v_paid integer := 0;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_bet from public.bets where id = p_bet_id for update;
  if not found then
    raise exception 'Bet not found';
  end if;
  if v_bet.status <> 'active' then
    raise exception 'This bet has already been settled';
  end if;
  if not (
    auth.uid() = v_bet.creator_id
    or exists (
      select 1 from public.groups g
      where g.id = v_bet.group_id and g.owner_id = auth.uid()
    )
  ) then
    raise exception 'Only the bet creator or group owner can settle this bet';
  end if;

  if coalesce(p_cancel, false) then
    v_status := 'cancelled';
  else
    if p_outcome is null then
      raise exception 'Choose the winning outcome';
    end if;
    if not exists (
      select 1 from jsonb_array_elements_text(v_bet.outcomes) as o(value)
      where o.value = p_outcome
    ) then
      raise exception 'That outcome is not on this bet';
    end if;
    v_status := 'resolved';
  end if;

  -- Lock every wallet that can be touched by this bet before writing.
  perform 1 from public.group_wallets where group_id = v_bet.group_id for update;

  for v_wager in
    select * from public.wagers
    where bet_id = p_bet_id and status = 'pending'
    for update
  loop
    select * into v_wallet
    from public.group_wallets
    where group_id = v_bet.group_id and user_id = v_wager.user_id;
    if not found then
      raise exception 'A participant is missing a wallet for this group';
    end if;

    if v_status = 'cancelled' then
      v_balance_after := v_wallet.balance + v_wager.amount;
      update public.group_wallets set balance = v_balance_after where id = v_wallet.id;

      update public.wagers set status = 'refunded' where id = v_wager.id;

      insert into public.transactions (
        group_id, user_id, type, amount, balance_before, balance_after, bet_id, description
      )
      values (
        v_bet.group_id, v_wager.user_id, 'refund', v_wager.amount,
        v_wallet.balance, v_balance_after, p_bet_id,
        format('Refund: %s', v_bet.title)
      );

      insert into public.notifications (user_id, type, title, message, reference_id)
      values (
        v_wager.user_id, 'bet_resolved', 'Bet cancelled',
        format('Your %s coins on "%s" were refunded.', v_wager.amount, v_bet.title),
        p_bet_id
      );

      v_refunded := v_refunded + 1;
    elsif v_wager.outcome = p_outcome then
      v_payout := v_wager.potential_payout;
      v_balance_after := v_wallet.balance + v_payout;

      update public.group_wallets
      set balance = v_balance_after,
          total_won = total_won + greatest(v_payout - v_wager.amount, 0)
      where id = v_wallet.id;

      update public.wagers set status = 'won' where id = v_wager.id;

      insert into public.transactions (
        group_id, user_id, type, amount, balance_before, balance_after, bet_id, description
      )
      values (
        v_bet.group_id, v_wager.user_id, 'win', v_payout,
        v_wallet.balance, v_balance_after, p_bet_id,
        format('Won "%s" on %s', p_outcome, v_bet.title)
      );

      insert into public.notifications (user_id, type, title, message, reference_id)
      values (
        v_wager.user_id, 'bet_won', 'You won!',
        format('Your call on "%s" was right. %s coins landed in your wallet.', v_bet.title, v_payout),
        p_bet_id
      );

      v_winners := v_winners + 1;
      v_paid := v_paid + v_payout;
    else
      update public.group_wallets
      set total_lost = total_lost + v_wager.amount
      where id = v_wallet.id;

      update public.wagers set status = 'lost' where id = v_wager.id;

      insert into public.transactions (
        group_id, user_id, type, amount, balance_before, balance_after, bet_id, description
      )
      values (
        v_bet.group_id, v_wager.user_id, 'loss', -v_wager.amount,
        v_wallet.balance, v_wallet.balance, p_bet_id,
        format('Lost "%s" on %s', p_outcome, v_bet.title)
      );

      insert into public.notifications (user_id, type, title, message, reference_id)
      values (
        v_wager.user_id, 'bet_lost', 'Bet settled',
        format('The result was "%s" on "%s". Better luck next time.', p_outcome, v_bet.title),
        p_bet_id
      );

      v_losers := v_losers + 1;
    end if;
  end loop;

  update public.bets
  set status = v_status,
      winning_outcome = case when v_status = 'resolved' then p_outcome else null end,
      resolved_at = now(),
      resolved_by = auth.uid()
  where id = p_bet_id;

  return jsonb_build_object(
    'status', v_status,
    'winning_outcome', case when v_status = 'resolved' then p_outcome else null end,
    'winners', v_winners,
    'losers', v_losers,
    'refunded', v_refunded,
    'payout', v_paid
  );
end;
$$;

revoke all on function public.resolve_bet(uuid, text, boolean) from public;
grant execute on function public.resolve_bet(uuid, text, boolean) to authenticated;
