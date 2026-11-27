import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Coins, PlusCircle, Ticket, Trophy, Users } from 'lucide-react'
import { Alert } from '../components/ui/alert'
import { CoinBalance } from '../components/ui/coin-balance'
import { EmptyState } from '../components/ui/empty-state'
import { PageHeader } from '../components/ui/page-header'
import { useAuth } from '../hooks/useAuth'
import { getBets, getGroups, getLeaderboard, getWallets } from '../lib/data'
import type { Bet, Group, LeaderboardRow, Wallet } from '../lib/types'

export default function Dashboard() {
  const { user, profile } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [bets, setBets] = useState<Bet[]>([])
  const [leaders, setLeaders] = useState<LeaderboardRow[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    let active = true
    ;(async () => {
      try {
        const [g, w] = await Promise.all([getGroups(user.id), getWallets(user.id)])
        if (!active) return
        setGroups(g)
        setWallets(w)
        const [b, l] = await Promise.all([
          getBets(g.map((item) => item.id)),
          g.length ? getLeaderboard(g[0].id) : Promise.resolve([]),
        ])
        if (!active) return
        setBets(b)
        setLeaders(l)
      } catch (e) {
        if (active) setError((e as Error).message)
      }
    })()
    return () => { active = false }
  }, [user])

  const totalBalance = useMemo(() => wallets.reduce((sum, w) => sum + w.balance, 0), [wallets])
  const totalWon = useMemo(() => wallets.reduce((sum, w) => sum + w.total_won, 0), [wallets])
  const activeBets = bets.filter((bet) => bet.status === 'active')
  const name = profile?.username || user?.email?.split('@')[0] || 'player'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="page">
      <section className="hero" data-enter>
        <div className="wrap">
          <div data-enter-step="1">
            <PageHeader
              eyebrow={today}
              title={`${greeting}, ${name}.`}
              lead="Here is what is happening across your groups today."
              actions={
                <>
                  <Link to="/join-group" className="btn btn--secondary"><Ticket size={16} aria-hidden="true" /> Join with code</Link>
                  <Link to="/create-bet" className="btn btn--primary"><PlusCircle size={16} aria-hidden="true" /> Create a bet</Link>
                </>
              }
            />
          </div>

          <div className="metric-grid" style={{ marginTop: 32 }} data-enter-step="2">
            <div className="metric metric--coin">
              <p className="metric-value">{totalBalance.toLocaleString()}</p>
              <p className="metric-label">Coins available</p>
            </div>
            <div className="metric">
              <p className="metric-value">{groups.length}</p>
              <p className="metric-label">Groups</p>
            </div>
            <div className="metric">
              <p className="metric-value">{activeBets.length}</p>
              <p className="metric-label">Open bets</p>
            </div>
            <div className="metric metric--gain">
              <p className="metric-value">{totalWon.toLocaleString()}</p>
              <p className="metric-label">Coins won</p>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap">
        {error && <div className="alert alert--error" style={{ marginBottom: 24 }}>{error}</div>}

        <section className="section">
          <div className="section-head">
            <h2 className="section-title">Your groups</h2>
            <div className="page-actions">
              <Link to="/join-group" className="btn btn--ghost btn--sm">Join with code</Link>
              <Link to="/create-group" className="btn btn--secondary btn--sm">New group</Link>
            </div>
          </div>
          {groups.length === 0 ? (
            <EmptyState icon={Users} title="No groups yet" text="Create a private group for your crew, or join one with an invite code." action="/create-group" actionLabel="Create a group" />
          ) : (
            <div className="grid-cards">
              {groups.map((group) => {
                const wallet = wallets.find((item) => item.group_id === group.id)
                return (
                  <Link key={group.id} to="/groups" className="surface card">
                    <div className="surface-head">
                      <span className="row-avatar" aria-hidden="true">{group.name[0].toUpperCase()}</span>
                      <span className="chip">{group.code}</span>
                    </div>
                    <h3 className="surface-title">{group.name}</h3>
                    <p className="section-note" style={{ marginTop: 6 }}>{group.description || 'Private prediction league'}</p>
                    <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
                      <CoinBalance balance={wallet?.balance ?? 1000} label="Group balance" />
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-head">
            <h2 className="section-title">Open bets</h2>
            <Link to="/create-bet" className="btn btn--secondary btn--sm">Create a bet</Link>
          </div>
          {activeBets.length === 0 ? (
            <EmptyState icon={PlusCircle} title="No open bets" text="Set a question, choose the outcomes, and let your group make the call." action="/create-bet" actionLabel="Create a bet" />
          ) : (
            <div className="grid-cards grid-cards--two">
              {activeBets.map((bet) => (
                <Link key={bet.id} to={`/bet/${bet.id}`} className="surface card">
                  <div className="surface-head">
                    <h3 className="surface-title">{bet.title}</h3>
                    <span className="chip chip--live">Live</span>
                  </div>
                  {bet.description && <p className="section-note">{bet.description}</p>}
                  <div className="outcome-list" style={{ marginTop: 20 }}>
                    {bet.outcomes.map((outcome, index) => (
                      <span key={outcome} className="outcome-chip">{outcome} <b>{bet.odds[index]}x</b></span>
                    ))}
                  </div>
                  <p className="section-note" style={{ marginTop: 20 }}>Closes {new Date(bet.closes_at).toLocaleString()}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="section split">
          <div className="surface">
            <div className="surface-head">
              <h2 className="surface-title">Standings</h2>
              <Link to="/leaderboard" className="btn btn--ghost btn--sm">Full board <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            {leaders.length === 0 ? (
              <p className="section-note" style={{ padding: '24px 0' }}>Join a group to see the standings.</p>
            ) : (
              <div className="list">
                {leaders.slice(0, 5).map((row, index) => (
                  <div key={row.user_id} className="list-row">
                    <div className="row-main">
                      <span className="row-avatar" aria-hidden="true">{index + 1}</span>
                      <div>
                        <p className="row-title">{row.username}{row.user_id === user?.id && <span className="chip chip--you" style={{ marginLeft: 8 }}>You</span>}</p>
                        <p className="row-sub">Won {row.total_won} · Lost {row.total_lost}</p>
                      </div>
                    </div>
                    <span className="row-value">{row.balance}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="surface">
            <div className="surface-head">
              <h2 className="surface-title">Your account</h2>
              <Trophy size={18} aria-hidden="true" className="text-coin" />
            </div>
            <p className="row-title">{profile?.username || name}</p>
            <p className="section-note" style={{ marginTop: 4 }}>{user?.email}</p>
            <div className="list" style={{ marginTop: 24 }}>
              <div className="list-row">
                <span className="row-sub">Groups joined</span>
                <span className="row-value">{groups.length}</span>
              </div>
              <div className="list-row">
                <span className="row-sub">Coins won</span>
                <span className="row-value">{totalWon.toLocaleString()}</span>
              </div>
              <div className="list-row">
                <span className="row-sub">Bets available</span>
                <span className="row-value">{bets.length}</span>
              </div>
            </div>
            <Link to="/profile" className="btn btn--secondary btn--block" style={{ marginTop: 20 }}>Open profile</Link>
          </div>
        </section>
      </div>
    </div>
  )
}
