import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Coins, Plus, Ticket, Users } from 'lucide-react'
import { EmptyState } from '../components/ui/empty-state'
import { useAuth } from '../hooks/useAuth'
import { getGroups, getLeaderboard, getWallets, joinGroup } from '../lib/data'
import type { Group, Wallet } from '../lib/types'

export default function Groups() {
  const { user } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [members, setMembers] = useState<Record<string, number>>({})
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    let active = true
    ;(async () => {
      try {
        const [g, w] = await Promise.all([getGroups(user.id), getWallets(user.id)])
        if (!active) return
        setGroups(g)
        setWallets(w)
        const counts = await Promise.all(g.map(async (group) => [group.id, (await getLeaderboard(group.id)).length] as const))
        if (!active) return
        setMembers(Object.fromEntries(counts))
      } catch (e) {
        if (active) setError((e as Error).message)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [user])

  const featured = groups[0]
  const featuredWallet = wallets.find((wallet) => wallet.group_id === featured?.id)
  const walletByGroup = useMemo(() => Object.fromEntries(wallets.map((wallet) => [wallet.group_id, wallet])), [wallets])

  const submitJoin = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!user || !code.trim()) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const group = await joinGroup(user.id, code)
      setMessage(`Joined ${group.name}.`)
      setCode('')
      const [g, w] = await Promise.all([getGroups(user.id), getWallets(user.id)])
      setGroups(g)
      setWallets(w)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <section className="hero" data-enter>
        <div className="wrap" data-enter-step="1">
          <p className="display-kicker">Your circle</p>
          <h1 className="display-title">
            The groups <em>that talk trash.</em>
          </h1>
          <p className="display-lead">Each group has its own coins, bets and standings. Invite codes keep the league private.</p>
          <div className="hero-actions">
            <Link to="/create-group" className="btn btn--primary"><Plus size={16} aria-hidden="true" /> New group</Link>
            <a href="#join" className="btn btn--secondary"><Ticket size={16} aria-hidden="true" /> Join a group</a>
          </div>
        </div>
      </section>

      <div className="wrap">
        {error && <div className="alert alert--error" style={{ marginTop: 24 }}>{error}</div>}
        {message && <div className="alert alert--success" style={{ marginTop: 24 }}>{message}</div>}

        {loading ? (
          <p className="section-note" style={{ padding: '64px 0', textAlign: 'center' }}>Loading groups…</p>
        ) : featured ? (
          <section className="balance-hero" style={{ marginTop: 32 }}>
            <div className="bet-card-head">
              <span className="display-kicker">Featured group</span>
              <span className="chip">{featured.code}</span>
            </div>
            <h2 className="display-title display-title--magenta" style={{ fontSize: 'clamp(40px, 6vw, 72px)' }}>{featured.name}</h2>
            <p className="section-note">{members[featured.id] || 1} member{(members[featured.id] || 1) === 1 ? '' : 's'} · {featured.description || 'Private prediction league'}</p>
            <div className="bet-card-foot" style={{ marginTop: 24 }}>
              <span><Coins size={14} aria-hidden="true" /> {featuredWallet?.balance ?? 1000} coins</span>
              <Link to={`/bets?group=${featured.id}`} className="link">View group →</Link>
            </div>
          </section>
        ) : (
          <div style={{ marginTop: 32 }}>
            <EmptyState icon={Users} title="No groups yet" text="Gather your crew and start a private prediction league." action="/create-group" actionLabel="Create your first group" />
          </div>
        )}

        <section className="section" id="join">
          <div className="section-head">
            <h2 className="section-title">Join a group</h2>
            <span className="section-note">Invite only</span>
          </div>
          <form onSubmit={submitJoin} className="surface" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 12, alignItems: 'end' }}>
            <label className="field">
              <span className="field-label">Invitation code</span>
              <input
                className="input mono"
                style={{ fontSize: 20, letterSpacing: '0.2em', textTransform: 'uppercase' }}
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase().replace(/\s/g, ''))}
                placeholder="ENTER CODE"
                minLength={4}
                maxLength={10}
                required
              />
            </label>
            <button type="submit" className="btn btn--primary" disabled={busy || !code.trim()}>{busy ? 'Joining…' : 'Join'}</button>
          </form>
        </section>

        <section className="section">
          <div className="section-head">
            <h2 className="section-title">Your groups</h2>
            <span className="section-note">{groups.length} total</span>
          </div>
          {groups.length === 0 ? (
            <p className="section-note" style={{ padding: '24px 0' }}>Create a group to get started.</p>
          ) : (
            <div className="grid-cards">
              {groups.map((group) => {
                const wallet = walletByGroup[group.id]
                return (
                  <div key={group.id} className="surface card">
                    <div className="surface-head">
                      <span className="row-avatar" aria-hidden="true">{group.name[0].toUpperCase()}</span>
                      <span className="chip">{group.code}</span>
                    </div>
                    <h3 className="surface-title">{group.name}</h3>
                    <p className="section-note" style={{ marginTop: 6 }}>{members[group.id] || 1} members</p>
                    <div className="bet-card-foot" style={{ marginTop: 20 }}>
                      <span>{wallet?.balance ?? 1000} coins</span>
                      <Link to={`/bets?group=${group.id}`} className="link">View group <ArrowRight size={13} aria-hidden="true" /></Link>
                    </div>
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
