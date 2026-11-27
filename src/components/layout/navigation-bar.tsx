import React, { useEffect, useState } from 'react'
import { useSession } from '@supabase/supabase-js'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { Shield, Users, Folder, MessageCircle, LayoutGrid, Layout, Square, Menu, ChevronDown, LogOut, Home, Settings, UserCircle, Package, AlertCircle, Clock, XCircle, CheckCircle, MapPin, Heart, Star, LogOut as LogOutIcon } from 'lucide-react'

import { Dashboard } from '../pages/Dashboard'
import { Groups } from '../pages/Groups'
import { CreateBet } from '../pages/CreateBet'
import { BetDetails } from '../pages/BetDetails'
import { Leaderboard } from '../pages/Leaderboard'
import { Profile } from '../pages/Profile'
import { Login } from '../pages/Auth/Login'
import { Register } from '../pages/Auth/Register'
import { ForgotPassword } from '../pages/Auth/ForgotPassword'
import { auth } from '../supabase'

function NavigationBar() {
  const { data: { session }, status } = useSession()
  const [user, setUser] = useState(null)
  const [groups, setGroups] = useState([])
  const [currentGroup, setCurrentGroup] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'authenticated') {
      setUser(session?.user ?? null)
    }
    if (user) {
      setGroups([{ id: '1', name: 'The Syndicate', code: 'SYNDICATE', members: 5 }])
      if (groups.length > 0) setCurrentGroup(groups[0].id)
    }
  }, [status, user, session])

  const handleLogout = async () => {
    await auth.signOut()
  }

  if (!user && status !== 'authenticated') {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-primary via-vibrant to-deep shadow-2xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-wider">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
              <line x1="9" y1="9" x2="9.01" y2="9"></line>
              <line x1="15" y1="9" x2="15.01" y2="9"></line>
              <line x1="9" y1="15" x2="9.01" y2="15"></line>
              <line x1="15" y1="15" x2="15.01" y2="15"></line>
            </svg>
            EL-CASINO
          </Link>
          <div className="flex items-center gap-3">
            <a href="/login" className="bg-vibrant text-white px-4 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-opacity">Sign In</a>
            <a href="/register" className="bg-transparent text-white px-4 py-2 rounded-full text-sm font-medium border border-primary/20 hover:bg-primary/5 transition-colors">Sign Up</a>
          </div>
        </div>
      </nav>
    )
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-primary via-vibrant to-deep shadow-2xl">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <button className="md:hidden p-2 rounded-lg hover:bg-primary/20 transition-colors">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-wider">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
            <line x1="9" y1="9" x2="9.01" y2="9"></line>
            <line x1="15" y1="9" x2="15.01" y2="9"></line>
            <line x1="9" y1="15" x2="9.01" y2="9"></line>
            <line x1="15" y1="15" x2="15.01" y2="15"></line>
          </svg>
          EL-CASINO
        </Link>
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-muted hover:text-white transition-colors font-medium">Home</Link>
          <Link to="/groups" className="text-muted hover:text-white transition-colors font-medium">Groups</Link>
          <Link to="/bet/create" className="text-muted hover:text-white transition-colors font-medium">Create Bet</Link>
          <Link to="/leaderboard" className="text-muted hover:text-white transition-colors font-medium">Leaderboard</Link>
          <Link to="/profile" className="text-muted hover:text-white transition-colors font-medium">Profile</Link>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative">
              <button className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full text-sm font-medium hover:bg-white/30 transition-colors">
                <img className="w-8 h-8 rounded-full object-cover" src={`https://ui-avatars.com/api?name=${user.username}+${Math.random().toString(36).slice(2, 7)}&background=130D20&color=FFD93D`} alt={user.username} />
                <span className="hidden md:inline">{user.username}</span>
              </button>
              <div className="absolute right-0 top-full mt-2 w-48 bg-white/5 rounded-lg p-3 shadow-lg grid grid-cols-1 gap-2">
                <a href="/profile" className="text-muted hover:text-white transition-colors text-sm">Profile</a>
                <button onClick={handleLogout} className="text-muted hover:text-white transition-colors text-sm">Logout</button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </nav>
  )
}

export default NavigationBar