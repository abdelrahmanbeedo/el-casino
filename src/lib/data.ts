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
  bet: Bet
  userId: string
  wallet: Wallet
  outcome: string
  amount: number
}): Promise<void> {
  const payout = Math.round(input.amount * (input.bet.odds[input.bet.outcomes.indexOf(input.outcome)] || 1))
  const balanceBefore = input.wallet.balance
  const balanceAfter = balanceBefore - input.amount
  if (balanceAfter < 0) throw new Error('Not enough coins in this group.')

  const { error: walletError } = await supabase
    .from('group_wallets')
    .update({ balance: balanceAfter })
    .eq('id', input.wallet.id)
  if (walletError) throw new Error(walletError.message)

  const { error: wagerError } = await supabase.from('wagers').insert({
    bet_id: input.bet.id,
    group_id: input.bet.group_id,
    user_id: input.userId,
    outcome: input.outcome,
    amount: input.amount,
    potential_payout: payout,
    status: 'pending',
  })
  if (wagerError) throw new Error(wagerError.message)

  await supabase.from('transactions').insert({
    group_id: input.bet.group_id,
    user_id: input.userId,
    type: 'wager',
    amount: -input.amount,
    balance_before: balanceBefore,
    balance_after: balanceAfter,
    bet_id: input.bet.id,
    description: `Wager on ${input.bet.title}`,
  })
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
