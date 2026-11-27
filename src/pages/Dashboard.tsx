import React, { useEffect, useState } from 'react'
import { useSession } from '@supabase/supabase-js'
import { ELButton } from '../components/ui/button'
import { ELCard } from '../components/ui/card'
import { CoinBalance } from '../components/ui/coin-balance'
import { NavigationBar } from '../components/layout/navigation-bar'
import { DollarSign, Users, MessageCircle, LayoutGrid, Layout, Trophy, LogOut, Home, Settings, UserCircle, Package, AlertCircle, Clock, XCircle, CheckCircle, MapPin, Heart, Star } from 'lucide-react'

export const Dashboard = () => {
  const [balance, setBalance] = useState(1000)
  const [groups, setGroups] = useState([])
  const [activeBets, setActiveBets] = useState([])
  const [recentResolved, setRecentResolved] = useState([])
  const [friendsActivity, setFriendsActivity] = useState([])
  const [leaderboard, setLeaderboard] = useState([])

  // Fetch data on mount
  useEffect(() => {
    // In a real app, fetch from Supabase
    // For now, use seed data
    const mockGroups = [
      {
        id: '1',
        name: 'The Syndicate',
        code: 'SYNDICATE',
        members: 5,
        myBalance: 1240,
        description: 'Friends since college'
      },
      {
        id: '2',
        name: 'Study Group',
        code: 'STUDY',
        members: 3,
        myBalance: 890,
        description: 'Study buddies'
      }
    ]

    const mockBets = [
      {
        id: '1',
        title: 'Will Egypt win tonight?',
        type: 'YES_NO',
        outcomes: ['YES', 'NO'],
        odds: [1.8, 2.2],
        status: 'active',
        closingAt: 'Today at 11:59 PM',
        creator: 'Ahmed',
        wagers: 3
      },
      {
        id: '2',
        title: 'Over 2.5 goals in the match?',
        type: 'OVER_UNDER',
        outcomes: ['OVER 2.5', 'UNDER 2.5'],
        odds: [1.9, 1.85],
        status: 'active',
        closingAt: 'Tomorrow at 8:00 PM',
        creator: 'Sofia',
        wagers: 7
      }
    ]

    const mockLeaderboard = [
      { rank: 1, username: 'Ahmed', avatar: 'https://ui-avatars.com/api?name=Ahmed&background=8538F5&color=FFFFFF', balance: 5230, profitLoss: 2430, bets: 15, winRate: '67%', totalProfit: 2430 },
      { rank: 2, username: 'Sofia', avatar: 'https://ui-avatars.com/api?name=Sofia&background=FF7828&color=FFFFFF', balance: 4810, profitLoss: 1810, bets: 12, winRate: '58%', totalProfit: 1810 },
      { rank: 3, username: 'Carlos', avatar: 'https://ui-avatars.com/api?name=Carlos&background=32105E&color=FFFFFF', balance: 4150, profitLoss: 1150, bets: 8, winRate: '50%', totalProfit: 1150 }
    ]

    setGroups(mockGroups)
    setActiveBets(mockBets)
    setLeaderboard(mockLeaderboard)

    // Mock fetch for recent activity
    setFriendsActivity([
      { user: 'Sofia', action: 'won 150 coins on bet "Will Egypt win?"', time: '2h ago' },
      { user: 'Carlos', action: 'lost 100 coins on bet "Over 2.5 goals?"', time: '5h ago' },
      { user: 'Ahmed', action: 'created bet "Will Mohamed arrive late?"', time: '1d ago' }
    ])
  }, [])

  return (
    <Router>
      <NavigationBar user={{ username: 'CurrentUser' }} setUser={() => {}} currentGroup={null} setCurrentGroup={() => {}} groups={[]} />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative min-h-[60vh] bg-gradient-to-b from-primary via-vibrant to-deep pt-20 pb-12">
          <div class="max-w-7xl mx-auto px-6 text-center">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white drop-shadow-[0_0_30px_rgba(130,38,245,0.5)] mb-4">
              WHAT'S THE MOVE TODAY?
            </h1>
            <p className="text-lg md:text-xl text-white/80 max-w-xl mx-auto mb-8 leading-relaxed">
              Your friends are making questionable predictions again.
            </p>
            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <ELButton variant="secondary" size="large" onClick={() => console.log('Create new bet')}>
                Create Bet
              </ELButton>
              <button className="px-8 py-3 text-lg font-bold bg-white/10 backdrop-blur-sm border border-white/10 rounded-full text-white hover:bg-white/20 transition-all">
                Browse Bets
              </button>
            </div>
          </div>
          {/* 3D Coin Illustration */}
          <div className="absolute bottom-0 right-0 md:right-8">
            <div className="relative animate-spin-float">
              <div className="w-64 h-64 rounded-3xl bg-gradient-to-br from-primary to-vibrant border-8 border-white/10 shadow-2xl"></div>
              <div className="absolute inset-0 rounded-3xl overflow-hidden">
                <div className="absolute -top-4 -right-4 w-20 h-20 bg-vibrant opacity-20 rounded-full blur-xl"></div>
                <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-bright opacity-20 rounded-full blur-md"></div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-6 py-12">
          {/* Groups Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-primary mb-4">Your Groups</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {groups.map((group) => (
                <ELCard key={group.id} className="p-6 hover:bg-primary/5 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-primary">{group.name}</h3>
                      <p className="text-muted text-sm">{group.description}</p>
                    </div>
                    <div className="text-sm">
                      <span className="text-vibrant font-medium">{group.myBalance}</span>
                      <span className="text-muted">coins</span>
                    </div>
                  </div>
                  <p className="text-muted text-xs mt-2">{group.members} members • Code: {group.code}</p>
                  <ELButton
                    variant="ghost"
                    size="small"
                    onClick={() => console.log('Join group')}
                  >
                    Join
                  </ELButton>
                </ELCard>
              ))}
            </div>
          </section>

          {/* Active Bets Section */}
          <section>
            <h2 className="text-2xl font-bold text-primary mb-6">Active Bets</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {activeBets.map((bet) => (
                <ELCard key={bet.id} className="p-6 border-b border-primary/10 last:border-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-primary">{bet.title}</h3>
                      <p className="text-muted text-sm mb-2">{bet.description}</p>
                      <div className="flex gap-2">
                        {bet.outcomes.map((outcome, index) => (
                          <span
                            key={index}
                            className={`px-3 py-1 text-sm rounded ${bet.status === 'active' ? 'bg-primary/10 text-primary' : 'bg-gray-600'} ${index === 0 ? 'border-b-2 border-primary' : ''}`}
                          >
                            {outcome}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-vibrant">{bet.closingAt}</p>
                      <ELButton
                        variant="ghost"
                        size="small"
                        onClick={() => console.log('View bet details')}
                        className="mt-2 text-vibrant text-sm"
                      >
                        View
                      </ELButton>
                    </div>
                  </div>
                </ELCard>
              ))}
              {activeBets.length === 0 && (
                <p className="text-muted text-center py-12">No active bets yet. Create your first bet!</p>
              )}
            </div>
          </section>

          {/* Recent Activity & Leaderboard */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <ELCard>
              <h2 className="text-2xl font-bold text-primary mb-4">Recent Activity</h2>
              <div className="space-y-4">
                {friendsActivity.map((activity) => (
                  <div key={activity.user} className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <Star className="w-5 h-5 text-vibrant" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{activity.user} {activity.action}</p>
                      <p className="text-muted text-xs">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ELCard>

            {/* Group Leaderboard Preview */}
            <ELCard>
              <h2 className="text-2xl font-bold text-primary mb-4">Group Leaderboard Preview</h2>
              <div className="space-y-3">
                {leaderboard.slice(0, 3).map((player) => (
                  <div key={player.username} className="flex items-center justify-between px-3 py-2 rounded">
                    <div className="flex items-center gap-3">
                      <img
                        src={player.avatar}
                        alt={player.username}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-medium text-primary">{player.username}</p>
                        <p className="text-muted text-xs">{player.bets} bets</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-vibrant">{player.balance}</p>
                      <p className="text-muted text-xs">{player.profitLoss > 0 ? `+${player.profitLoss}` : player.profitLoss}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ELCard>
          </section>
        </main>
      </div>
    </Router>
  )
}