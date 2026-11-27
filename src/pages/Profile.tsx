import React, { useEffect, useState } from 'react'
import { ELButton } from '../components/ui/button'
import { ELCard } from '../components/ui/card'
import { Users, Folder, Trophy, LogOut, Shield, UserCircle, Package, AlertCircle, Clock, XCircle, CheckCircle, MapPin, Heart, Star } from 'lucide-react'

interface Transaction {
  id: string
  type: 'initial' | 'wager' | 'win' | 'refund'
  amount: number
  description: string
  createdAt: string
}

interface ProfileData {
  username: string
  joinDate: string
  balance: number
  totalBets: number
  wins: number
  losses: number
  winRate: number
  biggestWin: number
  recentActivity: Transaction[]
}

export const Profile = () => {
  const [profile, setProfile] = useState<ProfileData | null>(null)

  useEffect(() => {
    const mockProfile: ProfileData = {
      username: 'Ahmed',
      joinDate: 'Nov 2026',
      balance: 1240,
      totalBets: 23,
      wins: 15,
      losses: 8,
      winRate: 65,
      biggestWin: 540,
      recentActivity: [
        { id: '1', type: 'win', amount: 180, description: 'Won on "Will Egypt win?"', createdAt: '2h ago' },
        { id: '2', type: 'wager', amount: 100, description: 'Wager on "Over 2.5 goals?"', createdAt: '5h ago' },
        { id: '3', type: 'win', amount: 360, description: 'Won on "Who scores first?"', createdAt: '1d ago' },
        { id: '4', type: 'refund', amount: 100, description: 'Bet cancelled - refunded', createdAt: '3d ago' },
        { id: '5', type: 'wager', amount: 50, description: 'Wager on "Will Mohamed arrive late?"', createdAt: '1d ago' }
      ]
    }
    setProfile(mockProfile)
  }, [])

  if (!profile) return <div>Loading profile...</div>

  const formatWinRate = () => `${profile.winRate}%`
  const formatBiggestWin = () => `${profile.biggestWin} coins`

  return (
    <div className="min-h-screen bg-background py-12 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Profile Header */}
        <ELCard className="p-6 mb-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-6">
            <div className="flex items-center gap-3">
              <img
                src='https://ui-avatars.com/api?name=Ahmed&background=8538F5&color=FFFFFF'
                alt={profile.username}
                className="w-32 h-32 rounded-3xl object-cover border-4 border-primary"
              />
              <div>
                <h1 className="text-3xl font-bold text-primary">{profile.username}</h1>
                <p className="text-muted text-sm">Member since {profile.joinDate}</p>
              </div>
            </div>

            {/* Balance Display */}
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-vibrant" />
              <span className="text-2xl font-bold text-primary">{profile.balance}</span>
              <span className="text-sm text-muted">coins</span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-4 rounded-lg bg-primary/5 border-primary/10">
              <p className="text-muted text-xs">Total Bets</p>
              <p className="text-2xl font-bold text-primary">{profile.totalBets}</p>
            </div>
            <div className="p-4 rounded-lg bg-primary/5 border-primary/10">
              <p className="text-muted text-xs">Wins</p>
              <p className="text-2xl font-bold text-vibrant">{profile.wins}</p>
            </div>
            <div className="p-4 rounded-lg bg-primary/5 border-primary/10">
              <p className="text-muted text-xs">Losses</p>
              <p className="text-2xl font-bold text-red-400">{profile.losses}</p>
            </div>
            <div className="p-4 rounded-lg bg-primary/5 border-primary/10">
              <p className="text-muted text-xs">Win Rate</p>
              <p className="text-2xl font-bold text-vibrant">{formatWinRate()}</p>
            </div>
          </div>
        </ELCard>

        {/* Biggest Win */}
        <ELCard className="p-6 mb-8">
          <h3 className="text-xl font-bold text-primary mb-3">Biggest Win</h3>
          <p className="text-3xl font-bold text-vibrant">{formatBiggestWin()}</p>
          <p className="text-muted mb-4">Your largest single payout</p>
          <ELButton variant="ghost" size="small" onClick={() => console.log('View history')}>
            View All
          </ELButton>
        </ELCard>

        {/* Transaction History */}
        <ELCard>
          <h3 className="text-xl font-bold text-primary mb-4">Transaction History</h3>
          <p className="text-muted text-sm mb-4">All currency movements</p>
          
          <div className="overflow-x-auto">
            <table className="w-full min-w-max">
              <thead>
                <tr className="border-b border-primary/10">
                  <th className="text-left text-sm font-medium text-muted p-4">Type</th>
                  <th className="text-left text-sm font-medium text-muted p-4">Amount</th>
                  <th className="text-left text-sm font-medium text-muted p-4">Description</th>
                  <th className="text-left text-sm font-medium text-muted p-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {profile.recentActivity.map((tx) => (
                  <tr key={tx.id} className="hover:bg-primary/5 transition-colors">
                    <td className="p-4 {
                      tx.type === 'initial' ? 'text-primary' :
                      tx.type === 'win' ? 'text-vibrant' :
                      tx.type === 'wager' ? 'text-primary' : 'text-muted'
                    } font-medium">
                      {tx.type === 'initial' ? 'Initial' : tx.type === 'win' ? 'Win' : tx.type === 'wager' ? 'Wager' : 'Refund'}
                    </td>
                    <td className="p-4 text-right font-bold {
                      tx.type === 'win' ? 'text-vibrant' :
                      tx.type === 'wager' ? 'text-primary' : 'text-muted'
                    }">
                      {tx.type === 'initial' ? '+' : tx.amount} coins
                    </td>
                    <td className="p-4">{tx.description}</td>
                    <td className="p-4 text-right text-sm text-muted">{tx.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ELCard>
      </div>
    </div>
  )
}