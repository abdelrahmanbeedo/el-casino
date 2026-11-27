import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Coins, Trophy, Users } from 'lucide-react'
import { Countdown } from '../components/ui/countdown'
import { ELButton } from '../components/ui/button'
import { Field } from '../components/ui/field'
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

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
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

  if (!bet) {
    return (
      <div className="page">
        <div className="wrap">
          {error ? <div className="alert alert--error">{error}</div> : <p className="section-note">Loading bet…</p>}
        </div>
      </div>
    )
  }

  const totalWagered = wagers.reduce((sum, wager) => sum + wager.amount, 0)
  const outcomeTotals = bet.outcomes.map((value) => wagers.filter((wager) => wager.outcome === value).reduce((sum, wager) => sum + wager.amount, 0))
  const payout = Math.round(amount * (bet.odds[bet.outcomes.indexOf(outcome)] || 1))
  const maxWager = Math.min(bet.max_wager, wallet?.balance ?? 0)

  return (
    <div className="page">
      <div className="wrap">
        <Link to="/" className="btn btn--ghost btn--sm"><ArrowLeft size={15} aria-hidden="true" /> Back to dashboard</Link>

        {error && <div className="alert alert--error" style={{ marginTop: 20 }}>{error}</div>}
        {success && <div className="alert alert--success" style={{ marginTop: 20 }}>{success}</div>}

        <section className="hero" style={{ paddingBottom: 0 }}>
          <div className="bet-card-head" style={{ marginTop: 20 }}>
            <p className="display-kicker">Bet details</p>
            <div className="bet-card-meta">
              <Countdown iso={bet.closes_at} />
              <span className={`chip${bet.status === 'active' ? ' chip--live' : ''}`}>{bet.status}</span>
            </div>
          </div>
          <h1 className="display-title" style={{ marginTop: 16 }}>{bet.title}</h1>
          <p className="display-lead">{bet.description || 'No extra context. Just the call.'}</p>
        </section>

        <div className="metric-grid" style={{ marginTop: 32 }}>
          <div className="metric metric--coin">
            <p className="metric-value">{totalWagered.toLocaleString()}</p>
            <p className="metric-label">Coins wagered</p>
          </div>
          <div className="metric">
            <p className="metric-value">{wagers.length}</p>
            <p className="metric-label">Predictions</p>
          </div>
          <div className="metric">
            <p className="metric-value">{bet.outcomes.length}</p>
            <p className="metric-label">Outcomes</p>
          </div>
          <div className="metric metric--coin">
            <p className="metric-value">{wallet?.balance ?? 0}</p>
            <p className="metric-label">Your group balance</p>
          </div>
        </div>

        <section className="split" style={{ marginTop: 40 }}>
          <div className="stack">
            <div className="surface">
              <div className="surface-head">
                <h2 className="surface-title">Pick your outcome</h2>
                <span className="section-note">{bet.status === 'active' ? 'Betting open' : 'Betting closed'}</span>
              </div>
              <div className="stack">
                {bet.outcomes.map((value, index) => {
                  const percent = totalWagered ? Math.round((outcomeTotals[index] / totalWagered) * 100) : 0
                  return (
                    <label key={value} className="outcome-option">
                      <span className="outcome-option-head">
                        <span className="row-main">
                          <input type="radio" name="outcome" value={value} checked={outcome === value} onChange={() => setOutcome(value)} disabled={bet.status !== 'active'} />
                          <span>{value}</span>
                        </span>
                        <b className="text-coin mono">{bet.odds[index]}x</b>
                      </span>
                      <span className="progress"><span className="progress-fill" style={{ width: `${percent}%` }} /></span>
                      <span className="row-sub">{percent}% of coins on this outcome</span>
                    </label>
                  )
                })}
              </div>
            </div>

            <div className="surface">
              <div className="surface-head">
                <h2 className="surface-title">Participants</h2>
                <Users size={18} aria-hidden="true" className="text-coin" />
              </div>
              {wagers.length === 0 ? (
                <p className="section-note" style={{ padding: '24px 0' }}>No predictions yet. Be the first.</p>
              ) : (
                <div className="list">
                  {wagers.slice(-8).reverse().map((wager) => (
                    <div key={wager.id} className="list-row">
                      <span className="row-title">{wager.outcome}</span>
                      <span className="row-value">{wager.amount} coins</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className="surface" style={{ position: 'sticky', top: 92 }}>
            <div className="surface-head">
              <h2 className="surface-title">Your wager</h2>
              <Trophy size={18} aria-hidden="true" className="text-coin" />
            </div>
            <p className="row-sub" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Coins size={15} aria-hidden="true" className="text-coin" /> Group balance: <b className="mono">{wallet?.balance ?? 0}</b>
            </p>
            <form onSubmit={submit} className="form-grid" style={{ marginTop: 20 }}>
              <Field label="Amount (coins)" hint={`Min ${bet.min_wager} · Max ${maxWager}`}>
                <input
                  className="input"
                  type="number"
                  min={bet.min_wager}
                  max={maxWager}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  required
                />
              </Field>
              <div className="metric metric--coin" style={{ textAlign: 'center' }}>
                <p className="metric-label">Potential win</p>
                <p className="metric-value" style={{ marginTop: 6 }}>{payout.toLocaleString()}</p>
              </div>
              <ELButton type="submit" size="large" fullWidth disabled={busy || bet.status !== 'active' || !wallet || amount < bet.min_wager || amount > maxWager}>
                {bet.status !== 'active' ? 'Betting closed' : busy ? 'Placing…' : 'Place bet'}
              </ELButton>
            </form>
          </aside>
        </section>
      </div>
    </div>
  )
}
