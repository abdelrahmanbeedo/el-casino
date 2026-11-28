import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Coins, LogOut, Save, Trophy, Users } from 'lucide-react'
import { ELButton } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { useAuth } from '../hooks/useAuth'
import { getBets, getGroups, getTransactions, getWallets, getWagers, updateUsername } from '../lib/data'
import type { Group, Transaction, Wallet, Wager } from '../lib/types'

const activityLabel = (transaction: Transaction) => {
  if (transaction.description) return transaction.description
  if (transaction.type === 'win') return 'Won a bet'
  if (transaction.type === 'loss') return 'Lost a bet'
  if (transaction.type === 'refund') return 'Bet refund'
  return transaction.amount > 0 ? 'Coins in' : 'Coins out'
}

export default function Profile() {
  const { user, profile, signOut, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [groups, setGroups] = useState<Group[]>([])
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [wagers, setWagers] = useState<Wager[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setUsername(profile?.username || user?.email?.split('@')[0] || '')
  }, [profile, user])

  useEffect(() => {
    if (!user) return
    let active = true
    ;(async () => {
      try {
        const [g, w, t] = await Promise.all([getGroups(user.id), getWallets(user.id), getTransactions(user.id)])
        const bets = await getBets(g.map((group) => group.id))
        const allWagers = await Promise.all(bets.map((bet) => getWagers(bet.id)))
        if (!active) return
        setGroups(g)
        setWallets(w)
        setTransactions(t)
        setWagers(allWagers.flat().filter((wager) => wager.user_id === user.id))
      } catch (e) {
        if (active) setError((e as Error).message)
      }
    })()
    return () => { active = false }
  }, [user])

  const save = async () => {
    if (!user || !username.trim()) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await updateUsername(user.id, username.trim())
      await refreshProfile()
      setMessage('Username updated.')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const totalWon = wallets.reduce((sum, wallet) => sum + wallet.total_won, 0)
  const totalLost = wallets.reduce((sum, wallet) => sum + wallet.total_lost, 0)
  const settled = wagers.filter((wager) => wager.status === 'won' || wager.status === 'lost')
  const wins = settled.filter((wager) => wager.status === 'won').length
  const winRate = settled.length ? Math.round((wins / settled.length) * 100) : 0
  const displayName = profile?.username || user?.email?.split('@')[0] || 'Player'
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : 'today'

  return (
    <div className="page">
      <section className="hero" data-enter>
        <div className="wrap" data-enter-step="1">
          <p className="display-kicker">Profile</p>
          <h1 className="display-title">
            {displayName}<em>.</em>
          </h1>
          <p className="display-lead">Member since {memberSince} · {user?.email}</p>
        </div>
      </section>

      <div className="wrap">
        {error && <div className="alert alert--error" style={{ marginTop: 24 }}>{error}</div>}
        {message && <div className="alert alert--success" style={{ marginTop: 24 }}>{message}</div>}

        <div className="metric-grid" style={{ marginTop: 32 }}>
          <div className="metric">
            <p className="metric-value">{wagers.length}</p>
            <p className="metric-label">Total bets</p>
          </div>
          <div className="metric metric--gain">
            <p className="metric-value">{winRate}%</p>
            <p className="metric-label">Win rate</p>
          </div>
          <div className="metric metric--coin">
            <p className="metric-value">{totalWon - totalLost >= 0 ? '+' : ''}{totalWon - totalLost}</p>
            <p className="metric-label">Profit</p>
          </div>
          <div className="metric">
            <p className="metric-value">{groups.length}</p>
            <p className="metric-label">Groups</p>
          </div>
        </div>

        <section className="section split">
          <div className="surface">
            <div className="surface-head">
              <h2 className="surface-title">Recent activity</h2>
              <Link to="/wallet" className="btn btn--ghost btn--sm">See all →</Link>
            </div>
            {transactions.length === 0 ? (
              <p className="section-note" style={{ padding: '24px 0' }}>No activity yet. Place a bet to get started.</p>
            ) : (
              <div className="list">
                {transactions.slice(0, 5).map((transaction) => {
                  const positive = transaction.amount > 0
                  return (
                    <div key={transaction.id} className="list-row">
                      <div>
                        <p className="row-title">{activityLabel(transaction)}</p>
                        <p className="row-sub mono">{new Date(transaction.created_at).toLocaleString()}</p>
                      </div>
                      <span className={`row-value ${positive ? 'text-positive' : 'text-negative'}`}>
                        {positive ? '+' : ''}{transaction.amount}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
            <div className="page-actions" style={{ marginTop: 20 }}>
              <Link to="/leaderboard" className="btn btn--secondary btn--sm"><Trophy size={14} aria-hidden="true" /> Leaderboard</Link>
              <Link to="/groups" className="btn btn--ghost btn--sm"><Users size={14} aria-hidden="true" /> My groups</Link>
            </div>
          </div>

          <div className="stack">
            <div className="surface">
              <div className="surface-head">
                <h2 className="surface-title">Edit username</h2>
                <span className="section-note">Visible in standings</span>
              </div>
              <form onSubmit={(event) => { event.preventDefault(); void save() }} className="form-grid">
                <Field label="Username" hint="3 to 30 characters.">
                  <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} minLength={3} maxLength={30} required />
                </Field>
                <ELButton type="submit" disabled={busy || username === profile?.username}>
                  <Save size={16} aria-hidden="true" /> {busy ? 'Saving…' : 'Save changes'}
                </ELButton>
              </form>
            </div>

            <div className="surface">
              <div className="surface-head">
                <h2 className="surface-title">Your wallets</h2>
                <Coins size={18} aria-hidden="true" className="text-coin" />
              </div>
              {wallets.length === 0 ? (
                <p className="section-note" style={{ padding: '24px 0' }}>No wallets yet. Join a group to get one.</p>
              ) : (
                <div className="list">
                  {wallets.map((wallet) => {
                    const group = groups.find((item) => item.id === wallet.group_id)
                    return (
                      <div key={wallet.id} className="list-row">
                        <div>
                          <p className="row-title">{group?.name || 'Group'}</p>
                          <p className="row-sub mono">{group?.code || '—'}</p>
                        </div>
                        <span className="row-value">{wallet.balance.toLocaleString()}</span>
                      </div>
                    )
                  })}
                </div>
              )}
              <div className="page-actions" style={{ marginTop: 20 }}>
                <Link to="/wallet" className="btn btn--secondary btn--sm">Open wallet →</Link>
              </div>
            </div>

            <ELButton type="button" variant="danger" fullWidth onClick={handleSignOut}>
              <LogOut size={16} aria-hidden="true" /> Sign out
            </ELButton>
          </div>
        </section>
      </div>
    </div>
  )
}
