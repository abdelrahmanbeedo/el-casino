import { NavLink } from 'react-router-dom'
import { Home, Plus, Trophy, UserRound, Users, Wallet } from 'lucide-react'

const items = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/groups', label: 'Groups', icon: Users },
  { to: '/leaderboard', label: 'Board', icon: Trophy },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/profile', label: 'Profile', icon: UserRound },
]

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Primary app navigation">
      <NavLink to="/create-bet" className="nav-fab">
        <Plus size={16} strokeWidth={2.4} aria-hidden="true" /> Create bet
      </NavLink>
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className="bottom-link">
          <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
