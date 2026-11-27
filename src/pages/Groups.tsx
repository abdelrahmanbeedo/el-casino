import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Coins, Plus, Ticket, Users } from 'lucide-react'
import { ELCard } from '../components/ui/card'
import { useAuth } from '../hooks/useAuth'
import { getGroups, getWallets } from '../lib/data'
import type { Group, Wallet } from '../lib/types'

export default function Groups() {
  const { user } = useAuth()
  const navigate = useNavigate()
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
    <main className="mx-auto max-w-7xl px-5 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-vibrant">Your circle</p>
          <h1 className="text-4xl font-black text-white">Groups</h1>
          <p className="mt-2 text-muted">Each group has its own coins, bets and bragging rights.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => navigate('/join-group')} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">
            <Ticket className="h-4 w-4" /> Join with code
          </button>
          <button onClick={() => navigate('/create-group')} className="inline-flex items-center gap-2 rounded-full bg-vibrant px-5 py-3 text-sm font-black text-white shadow-[0_5px_0_#c24e12]">
            <Plus className="h-4 w-4" /> New group
          </button>
        </div>
      </div>

      {error && <div className="mb-6 rounded-xl border border-red-400/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">{error}</div>}

      {loading ? (
        <p className="py-20 text-center text-muted">Loading groups...</p>
      ) : groups.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-primary/30 py-20 text-center">
          <Users className="mx-auto mb-4 h-12 w-12 text-primary" />
          <h2 className="text-xl font-black text-white">No groups yet</h2>
          <p className="mt-2 text-muted">Gather your crew and start a private prediction league.</p>
          <Link to="/create-group" className="mt-6 inline-block rounded-full bg-primary px-6 py-3 font-bold text-white">Create your first group</Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => {
            const wallet = wallets.find((w) => w.group_id === group.id)
            return (
              <ELCard key={group.id} className="flex flex-col">
                <div className="flex items-start justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary to-vibrant font-black text-white">{group.name[0].toUpperCase()}</span>
                  <span className="rounded-full bg-bright/15 px-3 py-1 font-mono text-xs font-bold text-bright">{group.code}</span>
                </div>
                <h2 className="mt-5 text-xl font-black text-white">{group.name}</h2>
                <p className="mt-1 flex-1 text-sm text-muted">{group.description || 'No description yet.'}</p>
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted">Your balance</p>
                    <p className="flex items-center gap-2 text-2xl font-black text-bright"><Coins className="h-5 w-5" /> {wallet?.balance ?? 1000}</p>
                  </div>
                  <Link to="/create-bet" className="rounded-full bg-primary/25 px-4 py-2 text-sm font-bold text-white hover:bg-primary/40">Create bet</Link>
                </div>
                <div className="mt-4 flex gap-4 text-xs text-muted">
                  <span>Won: <b className="text-emerald-400">{wallet?.total_won ?? 0}</b></span>
                  <span>Lost: <b className="text-red-400">{wallet?.total_lost ?? 0}</b></span>
                </div>
              </ELCard>
            )
          })}
        </div>
      )}
    </main>
  )
}
