import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Coins, LogOut, Save, Trophy, UserCircle, Users } from 'lucide-react'
import { ELCard } from '../components/ui/card'
import { useAuth } from '../hooks/useAuth'
import { getGroups, getWallets, updateUsername } from '../lib/data'
import type { Group, Wallet } from '../lib/types'

export default function Profile() {
  const { user, profile, signOut, refreshProfile } = useAuth()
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

  const totalWon = wallets.reduce((s, w) => s + w.total_won, 0)
  const totalLost = wallets.reduce((s, w) => s + w.total_lost, 0)

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <p className="mb-2 text-sm font-bold uppercase tracking-widest text-vibrant">Your corner</p>
      <h1 className="text-4xl font-black text-white">Profile</h1>

      {error && <div className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">{error}</div>}
      {message && <div className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-300">{message}</div>}

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <ELCard className="md:col-span-1">
          <div className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-primary to-vibrant text-3xl font-black text-white">
            {(profile?.username || user?.email || 'P')[0].toUpperCase()}
          </div>
          <h2 className="mt-5 break-all text-2xl font-black text-white">{profile?.username || 'Player'}</h2>
          <p className="mt-1 break-all text-sm text-muted">{user?.email}</p>
          <div className="mt-6 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-primary/15 p-3">
              <p className="text-lg font-black text-white">{groups.length}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted">Groups</p>
            </div>
            <div className="rounded-xl bg-emerald-500/15 p-3">
              <p className="text-lg font-black text-emerald-400">{totalWon}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted">Won</p>
            </div>
            <div className="rounded-xl bg-red-500/15 p-3">
              <p className="text-lg font-black text-red-400">{totalLost}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted">Lost</p>
            </div>
          </div>
          <button onClick={signOut} className="mt-7 flex w-full items-center justify-center gap-2 rounded-full border border-red-400/30 py-3 text-sm font-bold text-red-300 hover:bg-red-500/10">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </ELCard>

        <div className="space-y-6 md:col-span-2">
          <ELCard>
            <h3 className="mb-5 flex items-center gap-2 text-xl font-black text-white"><UserCircle className="h-5 w-5 text-vibrant" /> Edit profile</h3>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-muted">Username</span>
              <input value={username} onChange={(e) => setUsername(e.target.value)} minLength={3} maxLength={30} className={inputClass} />
            </label>
            <button onClick={save} disabled={busy || username === profile?.username} className="mt-5 inline-flex items-center gap-2 rounded-full bg-vibrant px-6 py-3 text-sm font-black text-white shadow-[0_4px_0_#c24e12] disabled:opacity-40">
              <Save className="h-4 w-4" /> {busy ? 'Saving...' : 'Save changes'}
            </button>
          </ELCard>

          <ELCard>
            <h3 className="mb-5 flex items-center gap-2 text-xl font-black text-white"><Coins className="h-5 w-5 text-bright" /> Your wallets</h3>
            {wallets.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">No wallets yet.</p>
            ) : (
              <div className="space-y-2">
                {wallets.map((w) => {
                  const group = groups.find((g) => g.id === w.group_id)
                  return (
                    <div key={w.id} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
                      <div>
                        <p className="font-bold text-white">{group?.name || 'Group'}</p>
                        <p className="font-mono text-xs text-muted">{group?.code || '—'}</p>
                      </div>
                      <span className="text-xl font-black text-bright">{w.balance}</span>
                    </div>
                  )
                })}
              </div>
            )}
            <div className="mt-5 flex gap-4 text-sm">
              <Link to="/groups" className="inline-flex items-center gap-2 font-bold text-vibrant hover:underline"><Users className="h-4 w-4" /> Groups</Link>
              <Link to="/leaderboard" className="inline-flex items-center gap-2 font-bold text-bright hover:underline"><Trophy className="h-4 w-4" /> Leaderboard</Link>
            </div>
          </ELCard>
        </div>
      </div>
    </main>
  )
}

const inputClass = 'w-full rounded-xl border border-primary/25 bg-white/5 px-4 py-3 text-white outline-none focus:border-vibrant focus:ring-2 focus:ring-vibrant/20'
