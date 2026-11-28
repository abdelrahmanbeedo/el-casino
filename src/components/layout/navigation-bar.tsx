import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Home, LogOut, Menu, PlusCircle, Trophy, Users, Wallet, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const links = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/bets', label: 'Explore bets', icon: PlusCircle },
  { to: '/groups', label: 'Groups', icon: Users },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
]

export default function NavigationBar() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const authPage = ['/login', '/register', '/forgot-password', '/reset-password'].includes(pathname)

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const displayName = profile?.username || user?.email?.split('@')[0] || 'Player'

  return (
    <header className={`site-header nav${authPage ? ' nav--auth' : ''}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      <nav className="wrap site-nav" aria-label="Main navigation">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <img className="brand-mark" src="/favicon.png" alt="" aria-hidden="true" />
          <span className="brand-name">EL-CASINO</span>
        </Link>

        <div className="nav-list">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className="nav-link">
              <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>

        <div className="header-actions">
          {user ? (
            <>
              <Link to="/profile" className="account-chip" onClick={() => setOpen(false)}>
                <span className="avatar" aria-hidden="true">{displayName[0].toUpperCase()}</span>
                <span>{displayName}</span>
              </Link>
              <button type="button" className="icon-button" onClick={handleSignOut} aria-label="Sign out" title="Sign out">
                <LogOut size={17} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn--primary btn--sm">Sign in</Link>
          )}
          <button
            type="button"
            className="icon-button menu-button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="mobile-menu wrap" id="mobile-nav">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className="nav-link" onClick={() => setOpen(false)}>
              <span className="mobile-nav-item">
                <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                {label}
              </span>
            </NavLink>
          ))}
          {user && (
            <NavLink to="/profile" className="nav-link" onClick={() => setOpen(false)}>
              <span className="mobile-nav-item">Profile</span>
            </NavLink>
          )}
        </div>
      )}
    </header>
  )
}
