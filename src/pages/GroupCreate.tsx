import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Users } from 'lucide-react'
import { ELCard } from '../components/ui/card'
import { useAuth } from '../hooks/useAuth'
import { createGroup } from '../lib/data'

export default function GroupCreate() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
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
    <main className="mx-auto max-w-xl px-5 py-12">
      <button onClick={() => navigate(-1)} className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-white"><ArrowLeft className="h-4 w-4" /> Back</button>
      <ELCard>
        <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary/25"><Users className="h-6 w-6 text-vibrant" /></span>
        <h1 className="text-3xl font-black text-white">Create a group</h1>
        <p className="mt-2 text-muted">Make a private space for your crew. Everyone starts with 1,000 coins.</p>

        {error && <div className="mt-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}

        <form onSubmit={submit} className="mt-7 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-muted">Group name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={40} placeholder="The Syndicate" className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-muted">Description <span className="font-normal">(optional)</span></span>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={160} placeholder="Friends since college" className={inputClass} />
          </label>
          <button type="submit" disabled={busy} className="w-full rounded-full bg-vibrant px-6 py-4 text-lg font-black text-white shadow-[0_6px_0_#c24e12] transition hover:-translate-y-0.5 disabled:opacity-50">
            {busy ? 'Creating...' : 'Create group'}
          </button>
        </form>
      </ELCard>
    </main>
  )
}

const inputClass = 'w-full rounded-xl border border-primary/25 bg-white/5 px-4 py-3 text-white placeholder:text-muted/50 outline-none focus:border-vibrant focus:ring-2 focus:ring-vibrant/20'
