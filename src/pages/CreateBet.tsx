import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Sparkles, Trash2 } from 'lucide-react'
import { ELCard } from '../components/ui/card'
import { useAuth } from '../hooks/useAuth'
import { createBet, getGroups } from '../lib/data'
import type { Group } from '../lib/types'

export default function CreateBet() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [groups, setGroups] = useState<Group[]>([])
  const [groupId, setGroupId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [outcomes, setOutcomes] = useState(['YES', 'NO'])
  const [odds, setOdds] = useState([2, 2])
  const [minWager, setMinWager] = useState(10)
  const [maxWager, setMaxWager] = useState(500)
  const [closesAt, setClosesAt] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    getGroups(user.id).then((g) => { setGroups(g); if (g.length) setGroupId(g[0].id) }).catch((e) => setError((e as Error).message))
  }, [user])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setBusy(true)
    setError('')
    try {
      const bet = await createBet({
        groupId,
        creatorId: user.id,
        title: title.trim(),
        description: description.trim(),
        outcomes: outcomes.map((o) => o.trim()).filter(Boolean),
        odds: odds.map(Number),
        minWager: Number(minWager),
        maxWager: Number(maxWager),
        closesAt: new Date(closesAt).toISOString(),
      })
      navigate(`/bet/${bet.id}`)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <p className="mb-2 text-sm font-bold uppercase tracking-widest text-vibrant">Start some chaos</p>
      <h1 className="text-4xl font-black text-white">Create a bet</h1>
      <p className="mt-2 text-muted">Set the question, the outcomes and the odds. Your group decides who's right.</p>

      {error && <div className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">{error}</div>}

      <ELCard className="mt-8">
        <form onSubmit={submit} className="space-y-6">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-muted">Group</span>
            <select value={groupId} onChange={(e) => setGroupId(e.target.value)} required className={inputClass}>
              <option value="" disabled>Select a group</option>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            {groups.length === 0 && <span className="mt-2 block text-xs text-bright">Create or join a group first.</span>}
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-muted">The question</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} placeholder="Will Egypt win tonight?" className={inputClass} />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-muted">Description <span className="font-normal">(optional)</span></span>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} maxLength={240} placeholder="Extra context for your group..." className={inputClass} />
          </label>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-muted">Outcomes & odds</span>
              {outcomes.length < 5 && (
                <button type="button" onClick={() => { setOutcomes([...outcomes, `OPTION ${outcomes.length + 1}`]); setOdds([...odds, 2]) }} className="inline-flex items-center gap-1 text-sm font-bold text-vibrant hover:underline">
                  <Plus className="h-4 w-4" /> Add outcome
                </button>
              )}
            </div>
            <div className="space-y-3">
              {outcomes.map((outcome, i) => (
                <div key={i} className="flex items-center gap-3">
                  <input
                    value={outcome}
                    onChange={(e) => setOutcomes(outcomes.map((o, idx) => idx === i ? e.target.value : o))}
                    required
                    maxLength={30}
                    className={inputClass}
                  />
                  <div className="flex items-center rounded-xl border border-primary/25 bg-white/5 px-3">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      step={0.1}
                      value={odds[i]}
                      onChange={(e) => setOdds(odds.map((o, idx) => idx === i ? Number(e.target.value) : o))}
                      required
                      className="w-16 bg-transparent py-3 text-right font-black text-bright outline-none"
                    />
                    <span className="text-sm font-bold text-muted">x</span>
                  </div>
                  {outcomes.length > 2 && (
                    <button type="button" onClick={() => { setOutcomes(outcomes.filter((_, idx) => idx !== i)); setOdds(odds.filter((_, idx) => idx !== i)) }} className="rounded-xl p-3 text-muted hover:bg-red-500/10 hover:text-red-400">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-muted">Min wager</span>
              <input type="number" min={1} value={minWager} onChange={(e) => setMinWager(Number(e.target.value))} required className={inputClass} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-muted">Max wager</span>
              <input type="number" min={1} value={maxWager} onChange={(e) => setMaxWager(Number(e.target.value))} required className={inputClass} />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-muted">Betting closes</span>
            <input type="datetime-local" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} required className={`${inputClass} [color-scheme:dark]`} />
          </label>

          <button type="submit" disabled={busy || !groupId || groups.length === 0} className="flex w-full items-center justify-center gap-2 rounded-full bg-vibrant px-6 py-4 text-lg font-black text-white shadow-[0_6px_0_#c24e12] transition hover:-translate-y-0.5 disabled:opacity-40">
            <Sparkles className="h-5 w-5" /> {busy ? 'Creating...' : 'Create bet'}
          </button>
        </form>
      </ELCard>
    </main>
  )
}

const inputClass = 'w-full rounded-xl border border-primary/25 bg-white/5 px-4 py-3 text-white placeholder:text-muted/50 outline-none focus:border-vibrant focus:ring-2 focus:ring-vibrant/20'
