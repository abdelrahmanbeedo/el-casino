import React from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { Home, Users, Folder, Shield, Trophy, LogOut, Settings, AlertCircle, Clock, XCircle, CheckCircle, MapPin, Heart, Star } from 'lucide-react'

import { Dashboard } from './pages/Dashboard'
import { CreateBet } from './pages/CreateBet'
import { BetDetails } from './pages/BetDetails'
import { Groups } from './pages/Groups'
import { GroupCreate } from './pages/GroupCreate'
import { GroupJoin } from './pages/GroupJoin'
import { Leaderboard } from './pages/Leaderboard'
import { Profile } from './pages/Profile'
import { Login } from './pages/Auth/Login'
import { Register } from './pages/Auth/Register'
import { ForgotPassword } from './pages/Auth/ForgotPassword'
import { auth } from './supabase'
import { useEffect, useState } from 'react'

function NavigationBar() {
  const [user, setUser] = useState(null)
  const [groups, setGroups] = useState([])

  useEffect(() => {
    if (auth.user) {
      setUser(auth.user)
    }
  }, [])

  if (!user) {
    return (
      <nav className="flex items-center justify-between px-6 py-4 bg-gradient-to-b from-primary to-deep">
        <div className="flex items-center gap-3">
          <Home className="w-6 h-6 text-vibrant" /> EL-CASINO
        </div>
        <div className="hidden md:flex items-center gap-4">
          <a href="#groups" className="text-muted hover:text-white transition-colors">Groups</a>
          <a href="#bet" className="text-muted hover:text-white transition-colors">Bets</a>
          <a href="#leaderboard" className="text-muted hover:text-white transition-colors">Leaderboard</a>
        </div>
        <button className="hidden md:block bg-vibrant text-white px-4 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-opacity">
          Sign in
        </button>
      </nav>
    )
  }

  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-gradient-to-b from-primary to-deep">
      <div className="flex items-center gap-3">
        <Home className="w-6 h-6 text-vibrant" /> EL-CASINO
      </div>
      <div className="hidden md:flex items-center gap-4">
        <a href="/" className="text-muted hover:text-white transition-colors">Home</a>
        <a href="/groups" className="text-muted hover:text-white transition-colors">Groups</a>
        <a href="/bet/create" className="text-muted hover:text-white transition-colors">Create Bet</a>
        <a href="/leaderboard" className="text-muted hover:text-white transition-colors">Leaderboard</a>
        <a href="/profile" className="text-muted hover:text-white transition-colors">Profile</a>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative">
          <button className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full text-sm font-medium hover:bg-white/30 transition-colors">
            <Users className="w-5 h-5" /> Profile
          </button>
          <div className="absolute right-0 top-full mt-2 w-48 bg-white/5 rounded-lg p-3 shadow-lg grid grid-cols-1 gap-2">
            <a href="/profile" className="text-muted hover:text-white transition-colors text-sm">Profile</a>
            <button onClick={() => console.log('Logout')} className="text-muted hover:text-white transition-colors text-sm">Logout</button>
          </div>
        </div>
      </div>
    </nav>
  )
}

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      const { data } = await auth.getSession()
      setIsAuthenticated(!!data.session)
    }
    checkAuth()
    const { data: { subscription } } = auth.onAuthStateChanged((session) => {
      setIsAuthenticated(!!session)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (!isAuthenticated) return <Login />

  return children
}

export default function App() {
  return (
    <Router>
      <PrivateRoute>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/create-group" element={<GroupCreate />} />
          <Route path="/join-group" element={<GroupJoin />} />
          <Route path="/bet/create" element={<CreateBet />} />
          <Route path="/bet/:id" element={<BetDetails />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Routes>
      </PrivateRoute>
    </Router>
  )
}