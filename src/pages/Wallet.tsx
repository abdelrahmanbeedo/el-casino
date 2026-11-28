import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownRight, ArrowUpRight, Coins, Ticket, Wallet as WalletIcon } from 'lucide-react'
import { EmptyState } from '../components/ui/empty-state'
import { useAuth } from '../hooks/useAuth'
import { getGroups, getTransactions, getWallets } from '../lib/data'
import type { Group, Transaction, Wallet as WalletRow } from '../lib/types'

const transactionLabel = (transaction: Transaction) => {
  if (transaction.description) return transaction.description
  if (transaction.type === 'initial') return 'Starting coins'
  if (transaction.type === 'win') return 'Won a bet'
  if (transaction.type === 'loss') return 'Lost a bet'
  if (transaction.type === 'refund') return 'Bet refund'
  return 'Placed a bet'
}

export default function Wallet() {
  const { user } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const [wallets, setWallets] = useState<WalletRow[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    let active = true
    ;(async () => {
      try {
        const [g, w, t] = await Promise.all([getGroups(user.id), getWallets(user.id), getTransactions(user.id)])
        if (!active) return
        setGroups(g)
        setWallets(w)
        setTransactions(t)
      } catch (e) {
        if (active) setError((e as Error).message)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [user])

  const total = useMemo(() => wallets.reduce((sum, wallet) => sum + wallet.balance, 0), [wallets])
  const groupNames = useMemo(() => Object.fromEntries(groups.map((group) => [group.id, group.name])), [groups])

  return (
    <div className="page">
      <section className="hero" data-enter>
        <div className="wrap" data-enter-step="1">
          <p className="display-kicker">Wallet</p>
          <h1 className="display-title">Your coins, <em>your calls.</em></h1>
          <p className="display-lead">One balance per group. Spend them on predictions, win them back when you call it right.</p>
        </div>
      </section>

      <div className="wrap">
        {error && <div className="alert alert--error" style={{ marginTop: 24 }}>{error}</div>}

        <section className="balance-hero" style={{ marginTop: 32 }}>
          <p className="display-kicker">Current balance</p>
          <p className="balance-value balance-value--hero mono">{total.toLocaleString()}</p>
          <p className="section-note">Across {wallets.length} group{wallets.length === 1 ? '' : 's'} · virtual coins only</p>
          <div className="hero-actions">
            <Link to="/groups" className="btn btn--secondary"><Ticket size={16} aria-hidden="true" /> Play with friends</Link>
            <Link to="/bets" className="btn btn--primary"><Coins size={16} aria-hidden="true" /> Explore bets</Link>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <h2 className="section-title">Group balances</h2>
            <Link to="/groups" className="btn btn--ghost btn--sm">See groups →</Link>
          </div>
          {wallets.length === 0 ? (
            <EmptyState icon={WalletIcon} title="No wallets yet" text="Join a group to receive your starting coins." action="/groups" actionLabel="Go to groups" />
          ) : (
            <div className="grid-cards">
              {wallets.map((wallet) => (
                <Link key={wallet.id} to="/leaderboard" className="surface card">
                  <div className="surface-head">
                    <span className="row-avatar" aria-hidden="true">{(groupNames[wallet.group_id] || 'G')[0].toUpperCase()}</span>
                    <span className="chip">{groupNames[wallet.group_id] || 'Group'}</span>
                  </div>
                  <p className="metric-label">Available</p>
                  <p className="row-value" style={{ fontSize: 28 }}>{wallet.balance.toLocaleString()}</p>
                  <div className="bet-card-foot" style={{ marginTop: 18 }}>
                    <span>Won {wallet.total_won}</span>
                    <span>Lost {wallet.total_lost}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-head">
            <h2 className="section-title">Transaction history</h2>
            <span className="section-note">{transactions.length} recent</span>
          </div>
          {loading ? (
            <p className="section-note" style={{ padding: '48px 0', textAlign: 'center' }}>Loading activity…</p>
          ) : transactions.length === 0 ? (
            <div className="surface">
              <p className="section-note" style={{ padding: '24px 0' }}>No transactions yet. Your first wager will show up here.</p>
            </div>
          ) : (
            <div className="surface surface--plain">
              {transactions.map((transaction) => {
                const positive = transaction.amount > 0
                return (
                  <div key={transaction.id} className="list-row" style={{ padding: '16px 20px' }}>
                    <div className="row-main">
                      <span className="row-avatar" aria-hidden="true">
                        {positive ? <ArrowUpRight size={16} aria-hidden="true" className="text-positive" /> : <ArrowDownRight size={16} aria-hidden="true" className="text-negative" />}
                      </span>
                      <div>
                        <p className="row-title">{transactionLabel(transaction)}</p>
                        <p className="row-sub mono">
                          {groupNames[transaction.group_id] || 'Group'} · {new Date(transaction.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    {transaction.bet_id ? (
                      <Link to={`/bet/${transaction.bet_id}`} className={`row-value ${positive ? 'text-positive' : 'text-negative'}`}>
                        {positive ? '+' : ''}{transaction.amount}
                      </Link>
                    ) : (
                      <span className={`row-value ${positive ? 'text-positive' : 'text-negative'}`}>
                        {positive ? '+' : ''}{transaction.amount}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
