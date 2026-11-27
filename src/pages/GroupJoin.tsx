import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Ticket } from 'lucide-react'
import { Alert } from '../components/ui/alert'
import { ELButton } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { useAuth } from '../hooks/useAuth'
import { joinGroup } from '../lib/data'

export default function GroupJoin() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!user) return
    setBusy(true)
    setError('')
    try {
      await joinGroup(user.id, code)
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
            <p className="eyebrow">Invite only</p>
            <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Ticket size={30} aria-hidden="true" className="text-coin" /> Join a group
            </h1>
            <p className="page-lead">Ask a friend for the invite code. You will start with 1,000 coins in that group.</p>
          </header>

          <div className="surface" style={{ marginTop: 32 }}>
            {error && <div className="alert alert--error" style={{ marginBottom: 20 }}>{error}</div>}
            <form onSubmit={submit} className="form-grid">
              <Field label="Invite code" hint="4 to 10 characters. Codes are not case-sensitive.">
                <input
                  className="input mono"
                  style={{ fontSize: 22, letterSpacing: '0.2em', textTransform: 'uppercase' }}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s/g, ''))}
                  required
                  minLength={4}
                  maxLength={10}
                  placeholder="ABC123"
                  autoCapitalize="characters"
                />
              </Field>
              <ELButton type="submit" size="large" fullWidth disabled={busy}>
                {busy ? 'Joining…' : 'Join group'}
              </ELButton>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
