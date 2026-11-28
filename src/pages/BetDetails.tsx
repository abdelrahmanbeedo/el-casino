import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Coins, RotateCcw, Trophy, Users } from 'lucide-react'
import { Countdown } from '../components/ui/countdown'
import { ELButton } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { useAuth } from '../hooks/useAuth'
import { getBet, getGroups, getWallets, getWagers, placeWager, resolveBet } from '../lib/data'
import type { Bet, Group, Wallet, Wager } from '../lib/types'

export default function BetDetails() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [bet, setBet] = useState<Bet | null>(null)
  const [group, setGroup] = useState<Group | null>(null)
  const [wagers, setWagers] = useState<Wager[]>([])
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [outcome, setOutcome] = useState('')
  const [settleOutcome, setSettleOutcome] = useState('')
  const [amount, setAmount] = useState(50)
  const [busy, setBusy] = useState(false)
  const [settling, setSettling] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [settleMessage, setSettleMessage] = useState('')
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!id || !user) return
    let active = true
    ;(async () => {
      try {
        const [b, w, wallets, groups] = await Promise.all([
          getBet(id),
          getWagers(id),
          getWallets(user.id),
          getGroups(user.id),
        ])
        if (!active) return
        setBet(b)
        setWagers(w)
        setWallet(wallets.find((item) => item.group_id === b?.group_id) || null)
        setGroup(groups.find((item) => item.id === b?.group_id) || null)
        if (b?.outcomes.length) {
          setOutcome(b.outcomes[0])
          setSettleOutcome(b.outcomes[0])
        }
      } catch (e) {
        if (active) setError((e as Error).message)
      }
    })()
    return () => { active = false }
  }, [id, user])

  const bettingOpen = Boolean(bet && bet.status === 'active' && new Date(bet.closes_at).getTime() > now)

  const reload = async () => {
    if (!id || !user) return
    const [b, w, wallets] = await Promise.all([getBet(id), getWagers(id), getWallets(user.id)])
    if (!b) return
    setBet(b)
    setWagers(w)
    setWallet(wallets.find((item) => item.group_id === b.group_id) || null)
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!bet || !user || !bettingOpen || !outcome) return
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      const result = await placeWager({ betId: bet.id, outcome, amount })
      setSuccess(`Bet placed on ${outcome}. Potential payout ${result.potentialPayout.toLocaleString()} coins.`)
      setAmount(50)
      await reload()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const settle = async (cancel: boolean) => {
    if (!bet || !user) return
    setSettling(true)
    setError('')
    setSuccess('')
    setSettleMessage('')
    try {
      const result = await resolveBet({
        betId: bet.id,
        outcome: cancel ? null : settleOutcome,
        cancel,
      })
      setSettleMessage(
        cancel
          ? `Refunded ${result.refunded} wager${result.refunded === 1 ? '' : 's'}.`
          : `Paid ${result.payout.toLocaleString()} coins to ${result.winners} winner${result.winners === 1 ? '' : 's'}. ${result.losers} lost.`
      )
      await reload()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSettling(false)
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

  const canSettle = Boolean(user && (bet.creator_id === user.id || group?.owner_id === user.id))
  const totalWagered = wagers.reduce((sum, wager) => sum + wager.amount, 0)
  const outcomeTotals = bet.outcomes.map((value) =>
    wagers.filter((wager) => wager.outcome === value).reduce((sum, wager) => sum + wager.amount, 0)
  )
  const payout = Math.round(amount * (bet.odds[bet.outcomes.indexOf(outcome)] || 1))
  const maxWager = Math.min(bet.max_wager, wallet?.balance ?? 0)

  const myWagers = wagers.filter((wager) => wager.user_id === user?.id)
  const myWon = myWagers.filter((wager) => wager.status === 'won').reduce((sum, wager) => sum + wager.potential_payout, 0)
  const myRefund = myWagers.filter((wager) => wager.status === 'refunded').reduce((sum, wager) => sum + wager.amount, 0)
  const myResult = myWon > 0 ? 'won' : myRefund > 0 ? 'refunded' : myWagers.some((wager) => wager.status === 'lost') ? 'lost' : 'pending'

  return (
    <div className="page">
      <div className="wrap">
        <Link to="/" className="btn btn--ghost btn--sm"><ArrowLeft size={15} aria-hidden="true" /> Back to dashboard</Link>

        {error && <div className="alert alert--error" style={{ marginTop: 20 }}>{error}</div>}
        {success && <div className="alert alert--success" style={{ marginTop: 20 }}>{success}</div>}
        {settleMessage && <div className="alert alert--success" style={{ marginTop: 20 }}>{settleMessage}</div>}

        <section className="hero" style={{ paddingBottom: 0 }}>
          <div className="bet-card-head" style={{ marginTop: 20 }}>
            <p className="display-kicker">Bet details</p>
            <div className="bet-card-meta">
              <Countdown iso={bet.closes_at} />
              <span className={`chip${bet.status === 'active' ? ' chip--live' : ''}`}>
                {bet.status === 'cancelled' ? 'refunded' : bet.status}
              </span>
            </div>
          </div>
          <h1 className="display-title" style={{ marginTop: 16 }}>{bet.title}</h1>
          <p className="display-lead">{bet.description || 'No extra context. Just the call.'}</p>
        </section>

        {bet.status !== 'active' && (
          <section className={`result-banner result-banner--${bet.status}`} role="status">
            <span className="chip chip--live">
              {bet.status === 'cancelled' ? <RotateCcw size={13} aria-hidden="true" /> : <Trophy size={13} aria-hidden="true" />}
              {bet.status === 'cancelled' ? 'Cancelled' : 'Final result'}
            </span>
            <p className="result-banner__title">
              {bet.status === 'cancelled' ? 'Bet cancelled — all coins refunded' : `The call was ${bet.winning_outcome}.`}
            </p>
            <p className="row-sub">
              {bet.status === 'cancelled'
                ? myRefund > 0
                  ? `Your ${myRefund.toLocaleString()} coins are back in your group wallet.`
                  : 'No wager of yours was affected.'
                : myResult === 'won'
                  ? `You called it. ${myWon.toLocaleString()} coins paid out.`
                  : myResult === 'lost'
                    ? 'Your call didn’t land this time.'
                    : 'You had no wager on this bet.'}
            </p>
          </section>
        )}

        {canSettle && bet.status === 'active' && (
          <section className="surface settle-panel" style={{ marginTop: 20 }}>
            <div className="surface-head">
              <h2 className="surface-title">Settle this bet</h2>
              <Trophy size={18} aria-hidden="true" className="text-coin" />
            </div>
            <p className="row-sub">Only the creator or group owner can call the result. Payouts and losses are recorded automatically.</p>
            <div className="settle-options">
              {bet.outcomes.map((value, index) => (
                <button
                  key={value}
                  type="button"
                  className={`settle-option${settleOutcome === value ? ' is-selected' : ''}`}
                  onClick={() => setSettleOutcome(value)}
                  disabled={settling}
                >
                  <span>{value}</span>
                  <span className="mono text-coin">{bet.odds[index]}x</span>
                </button>
              ))}
            </div>
            <div className="page-actions" style={{ marginTop: 16 }}>
              <ELButton type="button" disabled={settling || !settleOutcome} onClick={() => void settle(false)}>
                <CheckCircle2 size={16} aria-hidden="true" /> {settling ? 'Settling…' : 'Resolve & pay out'}
              </ELButton>
              <ELButton type="button" variant="ghost" disabled={settling} onClick={() => void settle(true)}>
                <RotateCcw size={16} aria-hidden="true" /> Cancel & refund all
              </ELButton>
            </div>
          </section>
        )}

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
                <span className="section-note">{bettingOpen ? 'Betting open' : 'Betting closed'}</span>
              </div>
              <div className="stack">
                {bet.outcomes.map((value, index) => {
                  const percent = totalWagered ? Math.round((outcomeTotals[index] / totalWagered) * 100) : 0
                  const winner = bet.winning_outcome === value
                  return (
                    <label key={value} className={`outcome-option${winner ? ' outcome-option--winner' : ''}`}>
                      <span className="outcome-option-head">
                        <span className="row-main">
                          <input
                            type="radio"
                            name="outcome"
                            value={value}
                            checked={outcome === value}
                            onChange={() => setOutcome(value)}
                            disabled={!bettingOpen}
                          />
                          <span>{value}</span>
                          {winner && <CheckCircle2 size={15} aria-label="Winning outcome" className="text-positive" />}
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
                      <div className="row-main">
                        <span className="row-title">{wager.outcome}</span>
                        {wager.status !== 'pending' && <span className={`chip chip--${wager.status}`}>{wager.status}</span>}
                      </div>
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
              <ELButton type="submit" size="large" fullWidth disabled={busy || !bettingOpen || !wallet || amount < bet.min_wager || amount > maxWager}>
                {!bettingOpen ? 'Betting closed' : busy ? 'Placing…' : 'Place bet'}
              </ELButton>
            </form>
          </aside>
        </section>
      </div>
    </div>
  )
}
