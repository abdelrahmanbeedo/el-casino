import { supabase } from '../supabase'
import type { Bet, Group, LeaderboardRow, Profile, Transaction, Wallet, Wager } from './types'

const clean = <T,>(data: T | null, error: { message: string } | null): T => {
  if (error) throw new Error(error.message)
  return data as T
}

export function makeGroupCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i += 1) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

export async function getGroups(userId: string): Promise<Group[]> {
  const { data, error } = await supabase
    .from('group_members')
    .select('groups ( id, name, description, code, owner_id, created_at )')
    .eq('user_id', userId)

  if (error) throw new Error(error.message)
  return ((data || []) as unknown as { groups: Group }[]).map((row) => row.groups).filter(Boolean)
}

export async function getWallets(userId: string): Promise<Wallet[]> {
  const { data, error } = await supabase.from('group_wallets').select('*').eq('user_id', userId)
  return clean<Wallet[]>(data, error)
}

export async function createGroup(userId: string, name: string, description: string): Promise<Group> {
  const code = makeGroupCode()
  const { data, error } = await supabase
    .from('groups')
    .insert({ name, description: description || null, code, owner_id: userId })
    .select('*')
    .single()
  const group = clean<Group>(data, error)

  await supabase.from('group_wallets').insert({ group_id: group.id, user_id: userId, balance: 1000 })
  return group
}

export async function joinGroup(userId: string, code: string): Promise<Group> {
  const normalized = code.trim().toUpperCase()
  const { data: groups, error: groupError } = await supabase
    .rpc('find_group_by_code', { group_code: normalized })
  if (groupError) throw new Error(groupError.message)

  const group = Array.isArray(groups) ? groups[0] : null
  if (!group) throw new Error('No group found with that code.')

  const { error } = await supabase.from('group_members').insert({ group_id: group.id, user_id: userId, role: 'member' })
  if (error && !error.message.includes('duplicate')) throw new Error(error.message)

  await supabase.from('group_wallets').upsert(
    { group_id: group.id, user_id: userId, balance: 1000 },
    { onConflict: 'group_id,user_id', ignoreDuplicates: true }
  )
  return group as Group
}

export async function getBets(groupIds: string[]): Promise<Bet[]> {
  if (!groupIds.length) return []
  const { data, error } = await supabase
    .from('bets')
    .select('*')
    .in('group_id', groupIds)
    .order('created_at', { ascending: false })
  return clean<Bet[]>(data, error)
}

export async function getBet(id: string): Promise<Bet | null> {
  const { data, error } = await supabase.from('bets').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(error.message)
  return data as Bet | null
}

export async function createBet(input: {
  groupId: string
  creatorId: string
  title: string
  description: string
  outcomes: string[]
  odds: number[]
  type: 'yes_no' | 'over_under' | 'multiple_choice'
  minWager: number
  maxWager: number
  closesAt: string
}): Promise<Bet> {
  const { data, error } = await supabase
    .from('bets')
    .insert({
      group_id: input.groupId,
      creator_id: input.creatorId,
      title: input.title,
      description: input.description || null,
      type: input.type,
      outcomes: input.outcomes,
      odds: input.odds,
      min_wager: input.minWager,
      max_wager: input.maxWager,
      closes_at: input.closesAt,
      resolution_deadline: input.closesAt,
      status: 'active',
    })
    .select('*')
    .single()
  return clean<Bet>(data, error)
}

export async function getWagers(betId: string): Promise<Wager[]> {
  const { data, error } = await supabase.from('wagers').select('*').eq('bet_id', betId)
  return clean<Wager[]>(data, error)
}

export async function getTransactions(userId: string): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)
  return clean<Transaction[]>(data, error)
}

export async function placeWager(input: {
  betId: string
  outcome: string
  amount: number
}): Promise<{ wagerId: string; balance: number; potentialPayout: number }> {
  const { data, error } = await supabase.rpc('place_wager', {
    p_bet_id: input.betId,
    p_outcome: input.outcome,
    p_amount: input.amount,
  })
  if (error) throw new Error(error.message)
  const result = data as { wager_id: string; balance: number; potential_payout: number } | null
  return {
    wagerId: String(result?.wager_id ?? ''),
    balance: Number(result?.balance ?? 0),
    potentialPayout: Number(result?.potential_payout ?? 0),
  }
}

export async function resolveBet(input: {
  betId: string
  outcome?: string | null
  cancel?: boolean
}): Promise<{
  status: string
  winningOutcome: string | null
  winners: number
  losers: number
  refunded: number
  payout: number
}> {
  const { data, error } = await supabase.rpc('resolve_bet', {
    p_bet_id: input.betId,
    p_outcome: input.outcome ?? null,
    p_cancel: input.cancel ?? false,
  })
  if (error) throw new Error(error.message)
  const result = data as {
    status: string
    winning_outcome: string | null
    winners: number
    losers: number
    refunded: number
    payout: number
  } | null
  return {
    status: String(result?.status ?? 'resolved'),
    winningOutcome: result?.winning_outcome ?? null,
    winners: Number(result?.winners ?? 0),
    losers: Number(result?.losers ?? 0),
    refunded: Number(result?.refunded ?? 0),
    payout: Number(result?.payout ?? 0),
  }
}

export async function getLeaderboard(groupId: string): Promise<LeaderboardRow[]> {
  const { data, error } = await supabase
    .from('group_wallets')
    .select('user_id, balance, total_won, total_lost, profiles ( username, avatar )')
    .eq('group_id', groupId)
    .order('balance', { ascending: false })
  if (error) throw new Error(error.message)
  return ((data || []) as any[]).map((row) => {
    const profile = (Array.isArray(row.profiles) ? row.profiles[0] : row.profiles) as Profile | undefined
    return {
      user_id: row.user_id,
      username: profile?.username || 'Player',
      avatar: profile?.avatar || null,
      balance: row.balance,
      total_won: row.total_won,
      total_lost: row.total_lost,
    }
  })
}

export async function updateUsername(userId: string, username: string): Promise<void> {
  const { error } = await supabase.from('profiles').update({ username }).eq('id', userId)
  if (error) throw new Error(error.message)
}
