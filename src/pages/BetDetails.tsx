import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Coins, Trophy, Users } from 'lucide-react'
import { ELCard } from '../components/ui/card'
import { useAuth } from '../hooks/useAuth'
import { getBet, getWallets, getWagers, placeWager } from '../lib/data'
import type { Bet, Wallet, Wager } from '../lib/types'

export default function BetDetails() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [bet, setBet] = useState<Bet | null>(null)
  const [wagers, setWagers] = useState<Wager[]>([])
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [outcome, setOutcome] = useState('')
  const [amount, setAmount] = useState(50)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!id || !user) return
    let active = true
    ;(async () => {
      try {
        const [b, w, wallets] = await Promise.all([getBet(id), getWagers(id), getWallets(user.id)])
        if (!active) return
        setBet(b)
        setWagers(w)
        setWallet(wallets.find((item) => item.group_id === b?.group_id) || null)
        if (b?.outcomes.length) setOutcome(b.outcomes[0])
      } catch (e) {
        if (active) setError((e as Error).message)
      }
    })()
    return () => { active = false }
  }, [id, user])

  const reload = async () => {
    if (!id || !user) return
    const [w, wallets] = await Promise.all([getWagers(id), getWallets(user.id)])
    setWagers(w)
    setWallet(wallets.find((item) => item.group_id === bet?.group_id) || null)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!bet || !user || !wallet || !outcome) return
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      await placeWager({ bet, userId: user.id, wallet, outcome, amount })
      setSuccess(`Bet placed on ${outcome}. Good luck.`)
      setAmount(50)
      await reload()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (!bet) return <main className="mx-auto max-w-3xl px-5 py-20 text-center text-muted">{error || 'Loading bet...'}</main>

  const totalWagered = wagers.reduce((sum, w) => sum + w.amount, 0)
  const outcomeTotals = bet.outcomes.map((o) => wagers.filter((w) => w.outcome === o).reduce((sum, w) => sum + w.amount, 0))
  const payout = Math.round(amount * (bet.odds[bet.outcomes.indexOf(outcome)] || 1))

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-white"><ArrowLeft className="h-4 w-4" /> Back to dashboard</Link>

      {error && <div className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">{error}</div>}
      {success && <div className="mb-5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-300">{success}</div>}

      <ELCard className="bg-gradient-to-br from-primary/25 to-vibrant/10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className={`rounded-full px-4 py-1.5 text-xs font-black uppercase tracking-wider ${bet.status === 'active' ? 'bg-bright text-deep' : 'bg-white/10 text-white'}`}>{bet.status}</span>
          <span className="text-sm text-muted">Closes {new Date(bet.closes_at).toLocaleString()}</span>
        </div>
        <h1 className="mt-5 text-3xl font-black leading-tight text-white sm:text-4xl">{bet.title}</h1>
        {bet.description && <p className="mt-3 text-muted">{bet.description}</p>}
        <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted">
          <span className="flex items-center gap-2"><Coins className="h-4 w-4 text-bright" /> {totalWagered} coins wagered</span>
          <span className="flex items-center gap-2"><Users className="h-4 w-4 text-vibrant" /> {wagers.length} predictions</span>
        </div>
      </ELCard>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ELCard>
            <h2 className="mb-5 text-xl font-black text-white">Pick your outcome</h2>
            <div className="space-y-3">
              {bet.outcomes.map((o, i) => {
                const pct = totalWagered ? Math.round((outcomeTotals[i] / totalWagered) * 100) : 0
                return (
                  <div key={o} className={`rounded-2xl border p-4 transition ${outcome === o ? 'border-vibrant bg-vibrant/10' : 'border-white/10 bg-white/5'}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-black text-white">{o}</span>
                      <span className="font-black text-bright">{bet.odds[i]}x</span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary to-vibrant" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-2 text-xs text-muted">{pct}% of coins on this outcome</p>
                  </div>
                )
              })}
            </div>
          </ELCard>

          <ELCard className="mt-6">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-black text-white"><Users className="h-5 w-5 text-vibrant" /> Recent predictions</h2>
            {wagers.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">No predictions yet. Be the first.</p>
            ) : (
              <div className="space-y-2">
                {wagers.slice(-8).reverse().map((w) => (
                  <div key={w.id} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-sm">
                    <span className="truncate text-white">{w.outcome}</span>
                    <span className="font-bold text-bright">{w.amount} coins</span>
                  </div>
                ))}
              </div>
            )}
          </ELCard>
        </div>

        <div className="lg:col-span-2">
          <ELCard className="lg:sticky lg:top-24">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-black text-white"><Trophy className="h-5 w-5 text-bright" /> Place a wager</h2>
            <p className="mb-5 flex items-center gap-2 text-sm text-muted"><Coins className="h-4 w-4 text-bright" /> Group balance: <b className="text-white">{wallet?.balance ?? 0}</b></p>
            <form onSubmit={submit} className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-muted">Outcome</span>
                <select value={outcome} onChange={(e) => setOutcome(e.target.value)} required className={inputClass}>
                  {bet.outcomes.map((o) => <option key={o} value={o}>{o} ({bet.odds[bet.outcomes.indexOf(o)]}x)</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-muted">Amount (coins)</span>
                <input type="number" min={bet.min_wager} max={Math.min(bet.max_wager, wallet?.balance ?? 0)} value={amount} onChange={(e) => setAmount(Number(e.target.value))} required className={inputClass} />
                <span className="mt-2 block text-xs text-muted">Min {bet.min_wager} · Max {bet.max_wager}</span>
              </label>
              <div className="rounded-xl border border-bright/20 bg-bright/10 p-4 text-center">
                <p className="text-xs uppercase tracking-widest text-muted">Potential payout</p>
                <p className="text-3xl font-black text-bright">{payout}</p>
              </div>
              <button type="submit" disabled={busy || bet.status !== 'active' || !wallet || amount < bet.min_wager || amount > (wallet?.balance ?? 0)} className="w-full rounded-full bg-vibrant px-6 py-4 font-black text-white shadow-[0_6px_0_#c24e12] disabled:opacity-40">
                {bet.status !== 'active' ? 'Betting closed' : busy ? 'Placing...' : 'Place wager'}
              </button>
            </form>
          </ELCard>
        </div>
      </div>
    </main>
  )
}

const inputClass = 'w-full rounded-xl border border-primary/25 bg-white/5 px-4 py-3 text-white outline-none focus:border-vibrant focus:ring-2 focus:ring-vibrant/20'
