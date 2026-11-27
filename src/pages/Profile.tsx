import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Coins, LogOut, Save, Trophy, Users } from 'lucide-react'
import { Alert } from '../components/ui/alert'
import { ELButton } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { PageHeader } from '../components/ui/page-header'
import { useAuth } from '../hooks/useAuth'
import { getGroups, getWallets, updateUsername } from '../lib/data'
import type { Group, Wallet } from '../lib/types'

export default function Profile() {
  const { user, profile, signOut, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [groups, setGroups] = useState<Group[]>([])
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setUsername(profile?.username || user?.email?.split('@')[0] || '')
  }, [profile, user])

  useEffect(() => {
    if (!user) return
    Promise.all([getGroups(user.id), getWallets(user.id)])
      .then(([g, w]) => { setGroups(g); setWallets(w) })
      .catch((e) => setError((e as Error).message))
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
  const displayName = profile?.username || user?.email?.split('@')[0] || 'Player'

  return (
    <div className="page">
      <div className="wrap">
        <PageHeader
          eyebrow="Your account"
          title="Profile"
          lead="Your username and coin balances across every group."
          actions={<Link to="/groups" className="btn btn--secondary"><Users size={16} aria-hidden="true" /> My groups</Link>}
        />

        {error && <div className="alert alert--error" style={{ marginTop: 24 }}>{error}</div>}
        {message && <div className="alert alert--success" style={{ marginTop: 24 }}>{message}</div>}

        <section className="split" style={{ marginTop: 32 }}>
          <div className="surface">
            <span className="row-avatar" style={{ width: 72, height: 72, fontSize: 24 }} aria-hidden="true">{displayName[0].toUpperCase()}</span>
            <h2 className="surface-title" style={{ marginTop: 20, fontSize: 26 }}>{displayName}</h2>
            <p className="section-note" style={{ marginTop: 4 }}>{user?.email}</p>

            <div className="metric-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginTop: 24 }}>
              <div className="metric">
                <p className="metric-value">{groups.length}</p>
                <p className="metric-label">Groups</p>
              </div>
              <div className="metric metric--gain">
                <p className="metric-value">{totalWon}</p>
                <p className="metric-label">Won</p>
              </div>
              <div className="metric">
                <p className="metric-value text-negative">{totalLost}</p>
                <p className="metric-label">Lost</p>
              </div>
            </div>

            <ELButton type="button" variant="danger" fullWidth style={{ marginTop: 24 }} onClick={handleSignOut}>
              <LogOut size={16} aria-hidden="true" /> Sign out
            </ELButton>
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
                <div>
                  <ELButton type="submit" disabled={busy || username === profile?.username}>
                    <Save size={16} aria-hidden="true" /> {busy ? 'Saving…' : 'Save changes'}
                  </ELButton>
                </div>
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
                <Link to="/leaderboard" className="btn btn--secondary btn--sm"><Trophy size={14} aria-hidden="true" /> Leaderboard</Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
