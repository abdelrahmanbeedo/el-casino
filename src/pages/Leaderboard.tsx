import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Crown, Trophy, Users } from 'lucide-react'
import { EmptyState } from '../components/ui/empty-state'
import { useAuth } from '../hooks/useAuth'
import { getGroups, getLeaderboard } from '../lib/data'
import type { Group, LeaderboardRow } from '../lib/types'

type Sort = 'balance' | 'won'

export default function Leaderboard() {
  const { user } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const [selected, setSelected] = useState('')
  const [rows, setRows] = useState<LeaderboardRow[]>([])
  const [sort, setSort] = useState<Sort>('balance')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    getGroups(user.id)
      .then((g) => { setGroups(g); if (g.length) setSelected(g[0].id) })
      .catch((e) => setError((e as Error).message))
  }, [user])

  useEffect(() => {
    if (!selected) { setRows([]); return }
    getLeaderboard(selected).then(setRows).catch((e) => setError((e as Error).message))
  }, [selected])

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => (sort === 'balance' ? b.balance - a.balance : b.total_won - a.total_won))
  }, [rows, sort])

  const groupName = groups.find((group) => group.id === selected)?.name

  return (
    <div className="page">
      <section className="hero" data-enter>
        <div className="wrap" data-enter-step="1">
          <p className="display-kicker">Standings {groupName ? `· ${groupName}` : ''}</p>
          <h1 className="display-title">
            Leader<em>board.</em>
          </h1>
          <p className="display-lead">Coins decide the order. Win bets and climb; lose them and you know why.</p>
        </div>
      </section>

      <div className="wrap">
        {error && <div className="alert alert--error" style={{ marginTop: 24 }}>{error}</div>}

        <section className="section">
          <div className="section-head">
            <h2 className="section-title">The board</h2>
            <div className="tabs" role="group" aria-label="Sort standings">
              <button type="button" className="tab" aria-selected={sort === 'balance'} onClick={() => setSort('balance')}>Coins</button>
              <button type="button" className="tab" aria-selected={sort === 'won'} onClick={() => setSort('won')}>Winnings</button>
            </div>
          </div>

          {groups.length > 1 && (
            <div className="tabs" role="group" aria-label="Choose a group" style={{ marginBottom: 20 }}>
              {groups.map((group) => (
                <button key={group.id} type="button" className="tab" aria-selected={selected === group.id} onClick={() => setSelected(group.id)}>
                  {group.name}
                </button>
              ))}
            </div>
          )}

          {sorted.length === 0 ? (
            <EmptyState icon={Trophy} title="No standings yet" text="Join or create a group to get on the board." action="/groups" actionLabel="Go to groups" />
          ) : (
            <div className="surface surface--plain">
              {sorted.map((row, index) => (
                <div key={row.user_id} className={`leader-row${row.user_id === user?.id ? ' leader-row--you' : ''}`}>
                  <div className="row-main">
                    <span className="rank-badge" aria-hidden="true">
                      {index === 0 ? <Crown size={16} aria-hidden="true" /> : index + 1}
                    </span>
                    <div>
                      <p className="row-title">
                        {row.username}
                        {row.user_id === user?.id && <span className="chip chip--you" style={{ marginLeft: 8 }}>You</span>}
                      </p>
                      <p className="row-sub">Won {row.total_won.toLocaleString()} · Lost {row.total_lost.toLocaleString()}</p>
                    </div>
                  </div>
                  <span className="row-value" style={{ fontSize: 18 }}>{row.balance.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {sorted.length > 0 && (
          <p className="section-note" style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={14} aria-hidden="true" /> {sorted.length} player{sorted.length === 1 ? '' : 's'} in this group. <Link to="/groups" className="link">Manage groups</Link>
          </p>
        )}
      </div>
    </div>
  )
}
