import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Crown, Trophy, Users } from 'lucide-react'
import { Alert } from '../components/ui/alert'
import { EmptyState } from '../components/ui/empty-state'
import { PageHeader } from '../components/ui/page-header'
import { useAuth } from '../hooks/useAuth'
import { getGroups, getLeaderboard } from '../lib/data'
import type { Group, LeaderboardRow } from '../lib/types'

export default function Leaderboard() {
  const { user } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const [selected, setSelected] = useState('')
  const [rows, setRows] = useState<LeaderboardRow[]>([])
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

  const groupName = groups.find((group) => group.id === selected)?.name

  return (
    <div className="page">
      <div className="wrap">
        <PageHeader
          eyebrow={groupName ? `Standings · ${groupName}` : 'Standings'}
          title="Leaderboard"
          lead="Coins decide the order. Win bets and climb; lose them and you know why."
        />

        {error && <div className="alert alert--error" style={{ marginTop: 24 }}>{error}</div>}

        {groups.length > 1 && (
          <div className="tabs" style={{ marginTop: 32 }} role="group" aria-label="Choose a group">
            {groups.map((group) => (
              <button key={group.id} type="button" className="tab" aria-selected={selected === group.id} onClick={() => setSelected(group.id)}>
                {group.name}
              </button>
            ))}
          </div>
        )}

        <section className="section">
          {rows.length === 0 ? (
            <EmptyState icon={Trophy} title="No standings yet" text="Join or create a group to get on the board." action="/groups" actionLabel="Go to groups" />
          ) : (
            <div className="surface surface--plain">
              {rows.map((row, index) => (
                <div key={row.user_id} className="list-row" style={{ padding: '16px 24px', borderBottom: index === rows.length - 1 ? 0 : undefined, background: row.user_id === user?.id ? 'rgba(255, 120, 40, 0.07)' : undefined }}>
                  <div className="row-main">
                    <span className="row-avatar" aria-hidden="true">
                      {index === 0 ? <Crown size={16} aria-hidden="true" className="text-coin" /> : index + 1}
                    </span>
                    <div>
                      <p className="row-title">
                        {row.username}
                        {row.user_id === user?.id && <span className="chip chip--you" style={{ marginLeft: 8 }}>You</span>}
                      </p>
                      <p className="row-sub">Won {row.total_won} · Lost {row.total_lost}</p>
                    </div>
                  </div>
                  <span className="row-value">{row.balance.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {rows.length > 0 && (
          <p className="section-note" style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={14} aria-hidden="true" /> {rows.length} player{rows.length === 1 ? '' : 's'} in this group. <Link to="/groups" className="link">Manage groups</Link>
          </p>
        )}
      </div>
    </div>
  )
}
