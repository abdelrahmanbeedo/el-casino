import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Sparkles, Trash2 } from 'lucide-react'
import { Alert } from '../components/ui/alert'
import { ELButton } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { PageHeader } from '../components/ui/page-header'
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
    getGroups(user.id)
      .then((g) => { setGroups(g); if (g.length) setGroupId(g[0].id) })
      .catch((e) => setError((e as Error).message))
  }, [user])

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
      <div className="wrap">
        <PageHeader
          eyebrow="New prediction"
          title="Create a bet"
          lead="Write the question, set the outcomes, and choose when betting closes. Your group decides who called it."
          actions={<Link to="/" className="btn btn--ghost">Cancel</Link>}
        />

        {error && <div className="alert alert--error" style={{ marginTop: 24 }}>{error}</div>}

        <div className="form-page" style={{ marginTop: 32 }}>
          <div className="surface">
            <form onSubmit={submit} className="form-grid">
              <Field label="Group" hint={groups.length === 0 ? 'Create or join a group first.' : undefined}>
                <select className="select" value={groupId} onChange={(e) => setGroupId(e.target.value)} required>
                  <option value="" disabled>Select a group</option>
                  {groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
                </select>
              </Field>

              <Field label="Question" hint="One clear question your group can answer.">
                <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} placeholder="Will Egypt win tonight?" />
              </Field>

              <Field label="Description" hint="Optional context, up to 240 characters.">
                <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} maxLength={240} placeholder="Add anything the group should know before betting." />
              </Field>

              <div>
                <div className="section-head" style={{ marginBottom: 12 }}>
                  <h2 className="section-title" style={{ fontSize: 18 }}>Outcomes and odds</h2>
                  {outcomes.length < 5 && (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => { setOutcomes([...outcomes, `OPTION ${outcomes.length + 1}`]); setOdds([...odds, 2]) }}
                    >
                      <Plus size={14} aria-hidden="true" /> Add outcome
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

              <div className="form-grid form-grid--two">
                <Field label="Minimum wager">
                  <input type="number" className="input" min={1} value={minWager} onChange={(e) => setMinWager(Number(e.target.value))} required />
                </Field>
                <Field label="Maximum wager">
                  <input type="number" className="input" min={1} value={maxWager} onChange={(e) => setMaxWager(Number(e.target.value))} required />
                </Field>
              </div>

              <Field label="Betting closes" hint="Pick a date and time in your local timezone.">
                <input className="input" style={{ colorScheme: 'dark' }} type="datetime-local" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} required />
              </Field>

              <ELButton type="submit" size="large" fullWidth disabled={busy || !groupId || groups.length === 0}>
                <Sparkles size={17} aria-hidden="true" /> {busy ? 'Creating…' : 'Create bet'}
              </ELButton>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
