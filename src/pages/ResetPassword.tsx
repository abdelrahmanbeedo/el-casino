import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import NavigationBar from '../components/layout/navigation-bar'
import { ELButton } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../supabase'

export default function ResetPassword() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) {
        setError(updateError.message)
        return
      }
      await supabase.auth.signOut()
      navigate('/login', { replace: true })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <NavigationBar />
      <main id="main">
        <section className="auth-hero hero" data-enter aria-labelledby="reset-statement">
          <div className="wrap hero-text">
            <div className="auth-grid">
              <div className="auth-copycol">
                <div>
                  <p className="eyebrow" data-enter-step="2">Account access</p>
                  <h1 id="reset-statement" className="auth-statement" data-enter-step="3">
                    New password. <em>Same crew.</em>
                  </h1>
                  <p className="auth-copy" data-enter-step="4">
                    Pick a fresh password, then sign in and get back to the board.
                  </p>
                </div>
              </div>

              <div className="auth-formcol" aria-label="Choose a new password">
                <div className="auth-form">
                  <p className="auth-title">Set a new password</p>
                  <p className="auth-subtitle">
                    {loading || user
                      ? 'Choose at least 6 characters.'
                      : 'Open the reset link from your email to choose a new one.'}
                  </p>

                  {!loading && user ? (
                    <form onSubmit={submit} className="form-grid" style={{ marginTop: 28 }}>
                      <div role="status" aria-live="polite">
                        {error && <div className="alert alert--error">{error}</div>}
                      </div>
                      <Field label="New password">
                        <input
                          className="input"
                          type="password"
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder="At least 6 characters"
                          required
                          minLength={6}
                          autoComplete="new-password"
                        />
                      </Field>
                      <ELButton type="submit" size="large" fullWidth disabled={busy}>
                        {busy ? 'Working…' : 'Update password'}
                        {!busy && <ArrowRight size={17} aria-hidden="true" />}
                      </ELButton>
                    </form>
                  ) : (
                    <div className="auth-links" style={{ marginTop: 28 }}>
                      <Link to="/forgot-password">Request a new reset link</Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="app-footer closing">
        <div className="wrap">
          <span>EL-CASINO · virtual coins only</span>
          <span>Built for group chats</span>
        </div>
      </footer>
    </>
  )
}
