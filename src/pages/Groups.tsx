import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Coins, Plus, Ticket, Users } from 'lucide-react'
import { Alert } from '../components/ui/alert'
import { EmptyState } from '../components/ui/empty-state'
import { PageHeader } from '../components/ui/page-header'
import { useAuth } from '../hooks/useAuth'
import { getGroups, getWallets } from '../lib/data'
import type { Group, Wallet } from '../lib/types'

export default function Groups() {
  const { user } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    Promise.all([getGroups(user.id), getWallets(user.id)])
      .then(([g, w]) => { setGroups(g); setWallets(w) })
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [user])

  return (
    <div className="page">
      <div className="wrap">
        <PageHeader
          eyebrow="Your circle"
          title="Groups"
          lead="Each group has its own coins, bets and standings. Invite codes keep the league private."
          actions={
            <>
              <Link to="/join-group" className="btn btn--secondary"><Ticket size={16} aria-hidden="true" /> Join with code</Link>
              <Link to="/create-group" className="btn btn--primary"><Plus size={16} aria-hidden="true" /> New group</Link>
            </>
          }
        />

        {error && <div className="alert alert--error" style={{ marginTop: 24 }}>{error}</div>}

        {loading ? (
          <p className="section-note" style={{ padding: '64px 0', textAlign: 'center' }}>Loading groups…</p>
        ) : groups.length === 0 ? (
          <div style={{ marginTop: 32 }}>
            <EmptyState icon={Users} title="No groups yet" text="Gather your crew and start a private prediction league." action="/create-group" actionLabel="Create your first group" />
          </div>
        ) : (
          <section className="section">
            <div className="section-head">
              <h2 className="section-title">All groups</h2>
              <span className="section-note">{groups.length} total</span>
            </div>
            <div className="grid-cards">
              {groups.map((group) => {
                const wallet = wallets.find((item) => item.group_id === group.id)
                return (
                  <div key={group.id} className="surface">
                    <div className="surface-head">
                      <span className="row-avatar" aria-hidden="true">{group.name[0].toUpperCase()}</span>
                      <span className="chip">{group.code}</span>
                    </div>
                    <h3 className="surface-title"><Link to="/groups" className="link">{group.name}</Link></h3>
                    <p className="section-note" style={{ marginTop: 6 }}>{group.description || 'Private prediction league'}</p>

                    <div className="list" style={{ marginTop: 20 }}>
                      <div className="list-row">
                        <span className="row-sub">Your balance</span>
                        <span className="row-value">{wallet?.balance ?? 1000}</span>
                      </div>
                      <div className="list-row">
                        <span className="row-sub">Coins won</span>
                        <span className="row-value text-positive">{wallet?.total_won ?? 0}</span>
                      </div>
                      <div className="list-row">
                        <span className="row-sub">Coins lost</span>
                        <span className="row-value text-negative">{wallet?.total_lost ?? 0}</span>
                      </div>
                    </div>

                    <Link to="/create-bet" className="btn btn--secondary btn--block" style={{ marginTop: 16 }}>
                      <Coins size={15} aria-hidden="true" /> Create a bet
                    </Link>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
