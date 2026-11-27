import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Sparkles, Trash2 } from 'lucide-react'
import { ELButton } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { useAuth } from '../hooks/useAuth'
import { createBet, getGroups } from '../lib/data'
import type { BetType, Group } from '../lib/types'

type Choice = { id: BetType; label: string }

const betTypes: Choice[] = [
  { id: 'yes_no', label: 'Yes / No' },
  { id: 'over_under', label: 'Over / Under' },
  { id: 'multiple_choice', label: 'Multiple choice' },
]

const defaults: Record<BetType, { outcomes: string[]; odds: number[] }> = {
  yes_no: { outcomes: ['YES', 'NO'], odds: [2, 2] },
  over_under: { outcomes: ['OVER', 'UNDER'], odds: [2, 2] },
  multiple_choice: { outcomes: ['OPTION 1', 'OPTION 2', 'OPTION 3'], odds: [2, 2, 2] },
}

export default function CreateBet() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [groups, setGroups] = useState<Group[]>([])
  const [groupId, setGroupId] = useState('')
  const [betType, setBetType] = useState<BetType>('yes_no')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [outcomes, setOutcomes] = useState(defaults.yes_no.outcomes)
  const [odds, setOdds] = useState(defaults.yes_no.odds)
  const [minWager, setMinWager] = useState(10)
  const [maxWager, setMaxWager] = useState(500)
  const [closesAt, setClosesAt] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    getGroups(user.id)
      .then((g) => { setGroups(g); if (g.length) setGroupId(g[0].id) })
      .catch((e) => setError((e as Error).message))
  }, [user])

  const chooseType = (type: BetType) => {
    setBetType(type)
    setOutcomes(defaults[type].outcomes)
    setOdds(defaults[type].odds)
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!user) return
    setBusy(true)
    setError('')
    try {
      const bet = await createBet({
        groupId,
        creatorId: user.id,
        title: title.trim(),
        description: description.trim(),
        outcomes: outcomes.map((value) => value.trim()).filter(Boolean),
        odds: odds.map(Number),
        type: betType,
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
    <div className="page">
      <section className="hero" data-enter>
        <div className="wrap" data-enter-step="1">
          <p className="display-kicker">New prediction</p>
          <h1 className="display-title">
            Create <em>a bet?</em>
          </h1>
          <p className="display-lead">Write the question, set the odds, and choose when betting closes. Your group decides who called it.</p>
          <div className="hero-actions">
            <Link to="/" className="btn btn--ghost">Cancel</Link>
          </div>
        </div>
      </section>

      <div className="wrap">
        {error && <div className="alert alert--error" style={{ marginTop: 24 }}>{error}</div>}

        <div className="form-page" style={{ marginTop: 32 }}>
          <form onSubmit={submit} className="surface" style={{ display: 'grid', gap: 18 }}>
            <div className="form-section">
              <p className="form-section-title">Setup</p>
              <Field label="Group" hint={groups.length === 0 ? 'Create or join a group first.' : undefined}>
                <select className="select" value={groupId} onChange={(e) => setGroupId(e.target.value)} required>
                  <option value="" disabled>Select a group</option>
                  {groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
                </select>
              </Field>
              <Field label="Bet title">
                <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} placeholder="Will Egypt win tonight?" />
              </Field>
              <Field label="Context" hint="Optional, up to 240 characters.">
                <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} maxLength={240} placeholder="Add anything the group should know before betting." />
              </Field>
            </div>

            <div className="form-section">
              <p className="form-section-title">Bet type</p>
              <div className="tabs" role="group" aria-label="Bet type">
                {betTypes.map((type) => (
                  <button key={type.id} type="button" className="tab" aria-selected={betType === type.id} onClick={() => chooseType(type.id)}>
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-section">
              <div className="surface-head" style={{ marginBottom: 0 }}>
                <p className="form-section-title">Outcomes &amp; odds</p>
                {betType === 'multiple_choice' && outcomes.length < 5 && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => { setOutcomes([...outcomes, `OPTION ${outcomes.length + 1}`]); setOdds([...odds, 2]) }}
                  >
                    <Plus size={14} aria-hidden="true" /> Add
                  </button>
                )}
              </div>
              <div className="stack">
                {outcomes.map((outcome, index) => (
                  <div key={index} className="form-grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) 116px auto', alignItems: 'center', gap: 8 }}>
                    <input
                      className="input"
                      value={outcome}
                      onChange={(e) => setOutcomes(outcomes.map((value, i) => i === index ? e.target.value : value))}
                      required
                      maxLength={30}
                      aria-label={`Outcome ${index + 1}`}
                    />
                    <label className="input-with-unit">
                      <input
                        type="number"
                        min={1}
                        max={100}
                        step={0.1}
                        value={odds[index]}
                        onChange={(e) => setOdds(odds.map((value, i) => i === index ? Number(e.target.value) : value))}
                        required
                        aria-label={`Odds for outcome ${index + 1}`}
                      />
                      <span>x</span>
                    </label>
                    {outcomes.length > 2 && (
                      <button
                        type="button"
                        className="icon-button"
                        aria-label={`Remove outcome ${index + 1}`}
                        onClick={() => { setOutcomes(outcomes.filter((_, i) => i !== index)); setOdds(odds.filter((_, i) => i !== index)) }}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-section">
              <p className="form-section-title">Wagers</p>
              <div className="form-grid form-grid--two">
                <Field label="Min wager">
                  <input type="number" className="input" min={1} value={minWager} onChange={(e) => setMinWager(Number(e.target.value))} required />
                </Field>
                <Field label="Max wager">
                  <input type="number" className="input" min={1} value={maxWager} onChange={(e) => setMaxWager(Number(e.target.value))} required />
                </Field>
              </div>
            </div>

            <div className="form-section">
              <p className="form-section-title">Deadline</p>
              <Field label="Betting closes" hint="Pick a date and time in your local timezone.">
                <input className="input" style={{ colorScheme: 'dark' }} type="datetime-local" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} required />
              </Field>
            </div>

            <ELButton type="submit" size="large" fullWidth disabled={busy || !groupId || groups.length === 0}>
              <Sparkles size={17} aria-hidden="true" /> {busy ? 'Dropping…' : 'Drop the bet'}
            </ELButton>
          </form>
        </div>
      </div>
    </div>
  )
}
