export type Profile = {
  id: string
  username: string
  avatar: string | null
  created_at: string
}

export type Group = {
  id: string
  name: string
  description: string | null
  code: string
  owner_id: string
  created_at: string
}

export type GroupMember = {
  id: string
  group_id: string
  user_id: string
  role: 'owner' | 'member'
  joined_at: string
}

export type Wallet = {
  id: string
  group_id: string
  user_id: string
  balance: number
  total_won: number
  total_lost: number
}

export type BetStatus = 'active' | 'resolved' | 'cancelled'
export type BetType = 'yes_no' | 'over_under' | 'multiple_choice'

export type Bet = {
  id: string
  group_id: string
  creator_id: string
  title: string
  description: string | null
  type: BetType
  status: BetStatus
  outcomes: string[]
  odds: number[]
  min_wager: number
  max_wager: number
  closes_at: string
  resolution_deadline: string
  created_at: string
  resolved_at: string | null
  winning_outcome: string | null
  resolved_by: string | null
}

export type WagerStatus = 'pending' | 'won' | 'lost' | 'refunded'

export type Wager = {
  id: string
  bet_id: string
  group_id: string
  user_id: string
  outcome: string
  amount: number
  potential_payout: number
  status: WagerStatus
  created_at: string
}

export type LeaderboardRow = {
  user_id: string
  username: string
  avatar: string | null
  balance: number
  total_won: number
  total_lost: number
}

export type Transaction = {
  id: string
  group_id: string
  user_id: string
  type: 'initial' | 'wager' | 'win' | 'loss' | 'refund'
  amount: number
  balance_before: number
  balance_after: number
  bet_id: string | null
  description: string | null
  created_at: string
}
