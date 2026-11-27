import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Coins, Home, LogOut, Menu, Users, X, Trophy, PlusCircle } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const links = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/groups', label: 'Groups', icon: Users },
  { to: '/create-bet', label: 'Create Bet', icon: PlusCircle },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
]

export default function NavigationBar() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-deep/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
        <Link to="/" className="group flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-vibrant font-black text-white shadow-lg">E</span>
          <span className="text-xl font-black italic tracking-tight text-white group-hover:text-bright">EL-CASINO</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  isActive ? 'bg-primary/25 text-bright' : 'text-muted hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link to="/profile" className="hidden items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold sm:flex">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-xs font-black">
                  {(profile?.username || user.email || 'P')[0].toUpperCase()}
                </span>
                <span className="max-w-24 truncate">{profile?.username || user.email?.split('@')[0]}</span>
                <Coins className="h-4 w-4 text-bright" />
              </Link>
              <button onClick={handleSignOut} title="Sign out" className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-white">
                <LogOut className="h-5 w-5" />
              </button>
            </>
          ) : (
            <Link to="/login" className="rounded-full bg-vibrant px-5 py-2 text-sm font-bold text-white shadow-[0_4px_0_#c24e12]">
              Sign in
            </Link>
          )}
          <button className="rounded-full p-2 text-white md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-deep px-5 py-4 md:hidden">
          {links.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-muted hover:bg-white/5 hover:text-white">
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          ))}
          {user && (
            <Link to="/profile" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-muted hover:bg-white/5 hover:text-white">
              <Users className="h-5 w-5" />
              Profile
            </Link>
          )}
        </div>
      )}
    </header>
  )
}
