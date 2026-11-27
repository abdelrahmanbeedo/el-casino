import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Users } from 'lucide-react'
import { Alert } from '../components/ui/alert'
import { ELButton } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { useAuth } from '../hooks/useAuth'
import { createGroup } from '../lib/data'

export default function GroupCreate() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!user) return
    setBusy(true)
    setError('')
    try {
      await createGroup(user.id, name.trim(), description.trim())
      navigate('/groups')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <div className="wrap">
        <div className="form-page form-page--narrow">
          <Link to="/groups" className="btn btn--ghost btn--sm"><ArrowLeft size={15} aria-hidden="true" /> Back to groups</Link>

          <header style={{ marginTop: 24 }}>
            <p className="eyebrow">New league</p>
            <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Users size={30} aria-hidden="true" className="text-coin" /> Create a group
            </h1>
            <p className="page-lead">Everyone who joins starts with 1,000 coins in this group. Share the invite code to add your crew.</p>
          </header>

          <div className="surface" style={{ marginTop: 32 }}>
            {error && <div className="alert alert--error" style={{ marginBottom: 20 }}>{error}</div>}
            <form onSubmit={submit} className="form-grid">
              <Field label="Group name" hint="2 to 40 characters. Your group sees this name.">
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={40} placeholder="The Syndicate" />
              </Field>
              <Field label="Description" hint="Optional, up to 160 characters.">
                <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={160} placeholder="Friends since college" />
              </Field>
              <ELButton type="submit" size="large" fullWidth disabled={busy}>
                {busy ? 'Creating…' : 'Create group'}
              </ELButton>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
