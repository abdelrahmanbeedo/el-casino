import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Crown, Medal, Trophy } from 'lucide-react'
import { ELCard } from '../components/ui/card'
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
    getGroups(user.id).then((g) => { setGroups(g); if (g.length) setSelected(g[0].id) }).catch((e) => setError((e as Error).message))
  }, [user])

  useEffect(() => {
    if (!selected) { setRows([]); return }
    getLeaderboard(selected).then(setRows).catch((e) => setError((e as Error).message))
  }, [selected])

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <p className="mb-2 text-sm font-bold uppercase tracking-widest text-bright">Bragging rights</p>
      <h1 className="text-4xl font-black text-white">Leaderboard</h1>
      <p className="mt-2 text-muted">Who's up, who's down, and who's delusional.</p>

      {error && <div className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">{error}</div>}

      {groups.length > 1 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {groups.map((g) => (
            <button key={g.id} onClick={() => setSelected(g.id)} className={`rounded-full px-5 py-2 text-sm font-bold transition ${selected === g.id ? 'bg-vibrant text-white' : 'bg-white/5 text-muted hover:bg-white/10'}`}>
              {g.name}
            </button>
          ))}
        </div>
      )}

      <ELCard className="mt-8">
        {rows.length === 0 ? (
          <div className="py-16 text-center">
            <Trophy className="mx-auto mb-4 h-12 w-12 text-primary" />
            <p className="font-bold text-white">No standings yet</p>
            <p className="mt-2 text-sm text-muted">Join or create a group to get on the board.</p>
            <Link to="/groups" className="mt-5 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-white">Go to groups</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {rows.map((row, i) => (
              <div key={row.user_id} className={`flex items-center justify-between rounded-2xl px-4 py-4 ${row.user_id === user?.id ? 'border border-vibrant/40 bg-vibrant/10' : 'bg-white/5'}`}>
                <div className="flex min-w-0 items-center gap-4">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-black ${i === 0 ? 'bg-bright text-deep' : i === 1 ? 'bg-slate-300 text-deep' : i === 2 ? 'bg-amber-700 text-white' : 'bg-primary/30 text-white'}`}>
                    {i === 0 ? <Crown className="h-5 w-5" /> : i < 3 ? <Medal className="h-5 w-5" /> : i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-black text-white">{row.username}{row.user_id === user?.id && <span className="ml-2 text-xs text-vibrant">(you)</span>}</p>
                    <p className="text-xs text-muted">Won {row.total_won} · Lost {row.total_lost}</p>
                  </div>
                </div>
                <span className="shrink-0 text-xl font-black text-bright">{row.balance}</span>
              </div>
            ))}
          </div>
        )}
      </ELCard>
    </main>
  )
}
