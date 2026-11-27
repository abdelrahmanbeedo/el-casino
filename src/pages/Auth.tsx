import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Coins, Sparkles, Trophy, Users } from 'lucide-react'
import { ELButton } from '../components/ui/button'
import { useAuth } from '../hooks/useAuth'

type Mode = 'login' | 'register' | 'forgot'

export default function Auth({ mode }: { mode: Mode }) {
  const { signIn, signUp, resetPassword } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const isLogin = mode === 'login'
  const isForgot = mode === 'forgot'

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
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

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary via-deep to-vibrant p-12 lg:flex">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-bright font-black text-deep">E</span>
          <span className="text-2xl font-black italic text-white">EL-CASINO</span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-bright">
            <Sparkles className="h-4 w-4" /> The group chat has a new scoreboard
          </p>
          <h1 className="text-5xl font-black leading-[0.95] tracking-tight text-white">
            WHAT'S THE<br />MOVE <span className="text-bright">TODAY?</span>
          </h1>
          <p className="mt-6 text-lg text-white/80">
            Make predictions with your friends. Brag when you're right. Pay the price when you're not.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { icon: Users, label: 'Private groups', value: '1000 coins each' },
              { icon: Coins, label: 'Virtual bets', value: 'Zero real money' },
              { icon: Trophy, label: 'Live standings', value: 'All-time bragging' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <Icon className="mb-3 h-6 w-6 text-bright" />
                <p className="text-sm font-bold text-white">{label}</p>
                <p className="text-xs text-white/60">{value}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm text-white/50">Built for the group chat. Not a gambling product.</p>
        <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-bright/20 blur-3xl" />
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-vibrant/30 blur-3xl" />
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-3xl font-black text-white">
              {isForgot ? 'Reset password' : isLogin ? 'Welcome back' : 'Join the casino'}
            </h2>
            <p className="mt-2 text-muted">
              {isForgot ? "We'll send you a link to set a new password." : isLogin ? 'Sign in to see your groups and bets.' : 'Create your account. It takes 10 seconds.'}
            </p>
          </div>

          {error && <div className="mb-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
          {message && <div className="mb-4 rounded-xl border border-bright/30 bg-bright/10 px-4 py-3 text-sm text-bright">{message}</div>}

          <form onSubmit={submit} className="space-y-5">
            {!isLogin && !isForgot && (
              <Field label="Username">
                <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="coolkid42" required minLength={3} className={inputClass} />
              </Field>
            )}
            <Field label="Email">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className={inputClass} />
            </Field>
            {!isForgot && (
              <Field label="Password">
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" required minLength={6} className={inputClass} />
              </Field>
            )}
            <ELButton type="submit" fullWidth size="large" disabled={busy}>
              {busy ? 'One sec...' : isForgot ? 'Send reset link' : isLogin ? 'Sign in' : 'Create account'}
              {!busy && <ArrowRight className="h-5 w-5" />}
            </ELButton>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
            {isLogin ? (
              <>
                <Link to="/forgot-password" className="hover:text-bright">Forgot password?</Link>
                <Link to="/register" className="font-bold text-bright hover:underline">New here? Create an account</Link>
              </>
            ) : (
              <Link to="/login" className="font-bold text-bright hover:underline">
                {isForgot ? 'Back to sign in' : 'Already have an account? Sign in'}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const inputClass =
  'w-full rounded-xl border border-primary/25 bg-white/5 px-4 py-3 text-white placeholder:text-muted/50 outline-none transition focus:border-vibrant focus:ring-2 focus:ring-vibrant/20'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-muted">{label}</span>
      {children}
    </label>
  )
}
