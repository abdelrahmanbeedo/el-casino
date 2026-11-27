import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PlusCircle, Ticket } from 'lucide-react'
import { BetCard } from '../components/ui/bet-card'
import { EmptyState } from '../components/ui/empty-state'
import { useAuth } from '../hooks/useAuth'
import { getBets, getGroups } from '../lib/data'
import type { Bet, Group } from '../lib/types'

type StatusFilter = 'all' | 'active' | 'closing' | 'resolved'

const filters: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'All bets' },
  { id: 'active', label: 'Active' },
  { id: 'closing', label: 'Closing soon' },
  { id: 'resolved', label: 'Resolved' },
]

function isClosingSoon(bet: Bet) {
  const diff = new Date(bet.closes_at).getTime() - Date.now()
  return bet.status === 'active' && diff > 0 && diff < 24 * 60 * 60 * 1000
}

export default function Explore() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [groups, setGroups] = useState<Group[]>([])
  const [bets, setBets] = useState<Bet[]>([])
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [groupId, setGroupId] = useState(searchParams.get('group') || 'all')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setGroupId(searchParams.get('group') || 'all')
  }, [searchParams])

  useEffect(() => {
    if (!user) return
    let active = true
    ;(async () => {
      try {
        const g = await getGroups(user.id)
        const b = await getBets(g.map((item) => item.id))
        if (!active) return
        setGroups(g)
        setBets(b)
      } catch (e) {
        if (active) setError((e as Error).message)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [user])

  const groupNames = useMemo(() => Object.fromEntries(groups.map((group) => [group.id, group.name])), [groups])

  const visible = useMemo(() => {
    return bets.filter((bet) => {
      if (groupId !== 'all' && bet.group_id !== groupId) return false
      if (filter === 'active') return bet.status === 'active'
      if (filter === 'closing') return isClosingSoon(bet)
      if (filter === 'resolved') return bet.status === 'resolved'
      return true
    })
  }, [bets, filter, groupId])

  return (
    <div className="page">
      <section className="hero" data-enter>
        <div className="wrap" data-enter-step="1">
          <p className="display-kicker">Explore bets</p>
          <h1 className="display-title">
            Put your coins <em>where your mouth is.</em>
          </h1>
          <p className="display-lead">Every open question from your groups, with live odds and a clock that does not wait.</p>
          <div className="hero-actions">
            <Link to="/create-bet" className="btn btn--primary"><PlusCircle size={16} aria-hidden="true" /> Drop a bet</Link>
            <Link to="/join-group" className="btn btn--secondary"><Ticket size={16} aria-hidden="true" /> Join with code</Link>
          </div>
        </div>
      </section>

      <div className="wrap">
        {error && <div className="alert alert--error" style={{ marginTop: 24 }}>{error}</div>}

        <section className="section">
          <div className="section-head">
            <h2 className="section-title">Explore bets</h2>
            <span className="section-note">{visible.length} showing</span>
          </div>

          <div className="tabs" role="group" aria-label="Filter bets by status" style={{ marginBottom: 12 }}>
            {filters.map((item) => (
              <button key={item.id} type="button" className="tab" aria-selected={filter === item.id} onClick={() => setFilter(item.id)}>
                {item.label}
              </button>
            ))}
          </div>

          {groups.length > 1 && (
            <div className="tabs" role="group" aria-label="Filter bets by group" style={{ marginBottom: 24 }}>
              <button type="button" className="tab" aria-selected={groupId === 'all'} onClick={() => setGroupId('all')}>All groups</button>
              {groups.map((group) => (
                <button key={group.id} type="button" className="tab" aria-selected={groupId === group.id} onClick={() => setGroupId(group.id)}>
                  {group.name}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <p className="section-note" style={{ padding: '48px 0', textAlign: 'center' }}>Loading bets…</p>
          ) : visible.length === 0 ? (
            <EmptyState
              icon={PlusCircle}
              title="No bets here yet"
              text="Try another filter, or write the next question for your group."
              action="/create-bet"
              actionLabel="Create a bet"
            />
          ) : (
            <div className="grid-cards grid-cards--two" style={{ marginTop: groups.length > 1 ? 0 : 24 }}>
              {visible.map((bet) => (
                <BetCard key={bet.id} bet={bet} groupName={groupNames[bet.group_id]} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
