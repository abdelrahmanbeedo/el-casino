import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import NavigationBar from '../components/layout/navigation-bar'
import { Alert } from '../components/ui/alert'
import { ELButton } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { useAuth } from '../hooks/useAuth'

type Mode = 'login' | 'register' | 'forgot'

export default function Auth({ mode }: { mode: Mode }) {
  const { signIn, signUp, resendConfirmation, resetPassword } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const isLogin = mode === 'login'
  const isForgot = mode === 'forgot'

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    try {
      if (isForgot) {
        const result = await resetPassword(email)
        if (result.error) setError(result.error)
        else setMessage('Password reset link sent. Check your inbox.')
      } else if (isLogin) {
        const result = await signIn(email, password)
        if (result.error) setError(result.error)
        else navigate('/')
      } else {
        const result = await signUp(email, password, username)
        if (result.error) setError(result.error)
        else if (result.message) setMessage(result.message)
        else navigate('/')
      }
    } finally {
      setBusy(false)
    }
  }

  const resend = async () => {
    if (!email) {
      setError('Enter your email first.')
      return
    }
    setError('')
    setMessage('')
    setBusy(true)
    try {
      const { error: resendError } = await resendConfirmation(email)
      if (resendError) setError(resendError)
      else setMessage('Confirmation email sent. Check your inbox.')
    } finally {
      setBusy(false)
    }
  }

  const title = isForgot ? 'Reset password' : isLogin ? 'Welcome back' : 'Create your account'
  const subtitle = isForgot
    ? 'Enter the email on your account. We will send a reset link.'
    : isLogin
      ? 'Sign in to see your groups, bets and standings.'
      : 'Pick a username, add an email, and start with 1,000 coins in every group you join.'

  return (
    <>
      <NavigationBar />
      <main id="main">
        <section className="auth-hero hero" data-enter aria-labelledby="auth-statement">
          <div className="wrap hero-text">
            <div className="auth-grid">
              <div className="auth-copycol">
                <div>
                  <p className="eyebrow" data-enter-step="2">Private prediction leagues</p>
                  <h1 id="auth-statement" className="auth-statement" data-enter-step="3">
                    Bet. Predict. <em>Win.</em>
                  </h1>
                  <p className="auth-copy" data-enter-step="4">
                    Your friends are making questionable predictions again. Create a group, set the odds, and put virtual coins where your mouth is.
                  </p>
                </div>

                <div className="preview" aria-label="EL-CASINO bet board preview" data-enter-step="4">
                  <div className="preview-head">
                    <span>Open bet</span>
                    <span className="chip chip--live">Live</span>
                  </div>
                  <div className="preview-row">
                    <strong>Will the group get the call right?</strong>
                    <span>2 outcomes</span>
                  </div>
                  <div className="preview-row">
                    <span className="outcome-list">
                      <span className="outcome-chip">Yes <b>2.0x</b></span>
                      <span className="outcome-chip">No <b>2.0x</b></span>
                    </span>
                    <span>1,000 coins</span>
                  </div>
                </div>

                <div className="auth-proof" data-moment="counter-rolls" data-enter-step="4">
                  <div className="metric metric--coin">
                    <p className="metric-value t-stat">1000</p>
                    <p className="metric-label">Coins per group</p>
                  </div>
                  <div className="metric">
                    <p className="metric-value t-stat">0</p>
                    <p className="metric-label">Real money used</p>
                  </div>
                  <div className="metric">
                    <p className="metric-value t-stat">3</p>
                    <p className="metric-label">Things you can do</p>
                  </div>
                </div>
              </div>

              <div className="auth-formcol" aria-label="Account access">
                <div className="auth-form">
                  <p className="auth-title">{title}</p>
                  <p className="auth-subtitle">{subtitle}</p>

                  <form onSubmit={submit} className="form-grid" style={{ marginTop: 28 }}>
                    <div role="status" aria-live="polite">
                      {error && <div className="alert alert--error">{error}</div>}
                      {message && <div className="alert alert--info">{message}</div>}
                    </div>
                    {!isLogin && !isForgot && (
                      <Field label="Username">
                        <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="coolkid42" required minLength={3} autoComplete="username" />
                      </Field>
                    )}
                    <Field label="Email">
                      <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" />
                    </Field>
                    {!isForgot && (
                      <Field label="Password">
                        <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" required minLength={6} autoComplete={isLogin ? 'current-password' : 'new-password'} />
                      </Field>
                    )}
                    <ELButton type="submit" size="large" fullWidth disabled={busy}>
                      {busy ? 'Working…' : isForgot ? 'Send reset link' : isLogin ? 'Sign in' : 'Create account'}
                      {!busy && <ArrowRight size={17} aria-hidden="true" />}
                    </ELButton>
                  </form>

                  <div className="auth-links">
                    {isLogin ? (
                      <>
                        <Link to="/forgot-password">Forgot password?</Link>
                        <Link to="/register">Create an account</Link>
                        <button type="button" className="link-button" onClick={resend} disabled={busy}>
                          Resend confirmation email
                        </button>
                      </>
                    ) : (
                      <Link to="/login">{isForgot ? 'Back to sign in' : 'Already have an account? Sign in'}</Link>
                    )}
                  </div>

                  <p className="auth-footnote">Virtual coins only · No real money</p>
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
