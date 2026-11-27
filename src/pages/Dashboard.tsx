import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Coins, PlusCircle, Sparkles, Trophy, Users } from 'lucide-react'
import { ELCard } from '../components/ui/card'
import { CoinBalance } from '../components/ui/coin-balance'
import { useAuth } from '../hooks/useAuth'
import { getBets, getGroups, getLeaderboard, getWallets } from '../lib/data'
import type { Bet, Group, LeaderboardRow, Wallet } from '../lib/types'

export default function Dashboard() {
  const { user, profile } = useAuth()
  const [groups, setGroups] = useState<Group[]>([])
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [bets, setBets] = useState<Bet[]>([])
  const [leaders, setLeaders] = useState<LeaderboardRow[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    let active = true
    ;(async () => {
      try {
        const [g, w] = await Promise.all([getGroups(user.id), getWallets(user.id)])
        if (!active) return
        setGroups(g)
        setWallets(w)
        const [b, l] = await Promise.all([getBets(g.map((item) => item.id)), g.length ? getLeaderboard(g[0].id) : Promise.resolve([])])
        if (!active) return
        setBets(b)
        setLeaders(l)
      } catch (e) {
        if (active) setError((e as Error).message)
      }
    })()
    return () => { active = false }
  }, [user])

  const totalBalance = useMemo(() => wallets.reduce((sum, w) => sum + w.balance, 0), [wallets])
  const activeBets = bets.filter((b) => b.status === 'active')

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-deep to-vibrant px-6 pb-24 pt-20 text-center">
        <div className="relative z-10 mx-auto max-w-4xl">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-bright backdrop-blur">
            <Sparkles className="h-4 w-4" /> Social predictions, zero real money
          </span>
          <h1 className="text-4xl font-black leading-[0.95] tracking-tight text-white drop-shadow-lg sm:text-6xl lg:text-7xl">
            WHAT'S THE MOVE <span className="text-bright">TODAY?</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-white/80">
            Your friends are making questionable predictions again. Put your coins where your mouth is.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link to="/create-bet" className="inline-flex items-center gap-2 rounded-full bg-vibrant px-8 py-4 text-lg font-black text-white shadow-[0_6px_0_#c24e12] transition hover:-translate-y-0.5">
              <PlusCircle className="h-5 w-5" /> Create a bet
            </Link>
            <Link to="/groups" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-8 py-4 text-lg font-bold text-white backdrop-blur transition hover:bg-white/20">
              Browse groups <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
          <div className="mt-10 flex justify-center">
            <CoinBalance balance={totalBalance} label="Total across groups" />
          </div>
        </div>
        <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-bright/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-vibrant/30 blur-3xl" />
      </section>

      <main className="mx-auto -mt-10 max-w-7xl space-y-10 px-5 pb-16">
        {error && <div className="rounded-2xl border border-red-400/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">{error}</div>}

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-2xl font-black text-white"><Users className="h-6 w-6 text-vibrant" /> Your groups</h2>
            <div className="flex gap-3">
              <Link to="/join-group" className="text-sm font-bold text-muted hover:text-bright">Join with code</Link>
              <Link to="/create-group" className="text-sm font-bold text-vibrant hover:underline">+ New group</Link>
            </div>
          </div>
          {groups.length === 0 ? (
            <EmptyState icon={Users} title="No groups yet" text="Create a private group for your crew, or join one with an invite code." action="/create-group" actionLabel="Create a group" />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {groups.map((group) => {
                const wallet = wallets.find((w) => w.group_id === group.id)
                return (
                  <Link key={group.id} to="/groups" className="group">
                    <ELCard className="h-full transition group-hover:-translate-y-1 group-hover:border-vibrant/50">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-black text-white">{group.name}</h3>
                          <p className="text-sm text-muted">{group.description || 'No description'}</p>
                        </div>
                        <Coins className="h-5 w-5 text-bright" />
                      </div>
                      <div className="mt-5 flex items-end justify-between">
                        <span className="text-2xl font-black text-bright">{(wallet?.balance ?? 1000).toLocaleString()}</span>
                        <span className="rounded-full bg-primary/20 px-3 py-1 font-mono text-xs text-muted">{group.code}</span>
                      </div>
                    </ELCard>
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-2xl font-black text-white"><Sparkles className="h-6 w-6 text-bright" /> Active bets</h2>
            <Link to="/create-bet" className="text-sm font-bold text-vibrant hover:underline">Create one</Link>
          </div>
          {activeBets.length === 0 ? (
            <EmptyState icon={Sparkles} title="No active bets" text="Start the chaos. Create the first prediction for your group." action="/create-bet" actionLabel="Create a bet" />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {activeBets.map((bet) => (
                <Link key={bet.id} to={`/bet/${bet.id}`} className="group">
                  <ELCard className="h-full transition group-hover:-translate-y-1 group-hover:border-bright/40">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-black text-white">{bet.title}</h3>
                        <p className="mt-1 text-sm text-muted">{bet.description || 'No description'}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-bright/15 px-3 py-1 text-xs font-bold text-bright">LIVE</span>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {bet.outcomes.map((outcome, i) => (
                        <span key={outcome} className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-sm font-semibold text-white">
                          {outcome} <span className="text-bright">{bet.odds[i]}x</span>
                        </span>
                      ))}
                    </div>
                    <p className="mt-4 text-xs text-muted">Closes {new Date(bet.closes_at).toLocaleString()}</p>
                  </ELCard>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <ELCard>
            <h2 className="mb-5 flex items-center gap-2 text-2xl font-black text-white"><Trophy className="h-6 w-6 text-bright" /> Leaderboard</h2>
            {leaders.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">No standings yet. Join a group to see the rankings.</p>
            ) : (
              <div className="space-y-2">
                {leaders.slice(0, 5).map((row, i) => (
                  <div key={row.user_id} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-black ${i === 0 ? 'bg-bright text-deep' : 'bg-primary/30 text-white'}`}>{i + 1}</span>
                      <span className="font-bold text-white">{row.user_id === user?.id ? `${row.username} (you)` : row.username}</span>
                    </div>
                    <span className="font-black text-bright">{row.balance}</span>
                  </div>
                ))}
              </div>
            )}
            <Link to="/leaderboard" className="mt-5 inline-block text-sm font-bold text-vibrant hover:underline">Full leaderboard →</Link>
          </ELCard>

          <ELCard>
            <h2 className="mb-5 text-2xl font-black text-white">Welcome, {profile?.username || user?.email?.split('@')[0] || 'player'}</h2>
            <p className="text-muted">Every group has its own economy. You start with 1,000 coins per group — spend them on predictions, earn them by being right.</p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-primary/15 p-4">
                <p className="text-3xl font-black text-white">{groups.length}</p>
                <p className="text-xs uppercase tracking-widest text-muted">Groups</p>
              </div>
              <div className="rounded-2xl bg-vibrant/15 p-4">
                <p className="text-3xl font-black text-white">{bets.length}</p>
                <p className="text-xs uppercase tracking-widest text-muted">Bets available</p>
              </div>
            </div>
            <Link to="/profile" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-vibrant hover:underline">View your profile <ArrowRight className="h-4 w-4" /></Link>
          </ELCard>
        </section>
      </main>
    </div>
  )
}

function EmptyState({ icon: Icon, title, text, action, actionLabel }: { icon: any; title: string; text: string; action: string; actionLabel: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-primary/30 bg-white/[0.02] px-6 py-12 text-center">
      <Icon className="mx-auto mb-4 h-10 w-10 text-primary" />
      <h3 className="text-lg font-black text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{text}</p>
      <Link to={action} className="mt-5 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-bold text-white">{actionLabel}</Link>
    </div>
  )
}
