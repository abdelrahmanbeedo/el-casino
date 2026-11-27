import React, { useEffect, useState } from 'react'
import { ELButton } from '../components/ui/button'
import { ELCard } from '../components/ui/card'
import { Users, Folder, Trophy, LogOut, Shield, UserCircle, Package, AlertCircle, Clock, XCircle, CheckCircle, MapPin, Heart, Star } from 'lucide-react'

interface Player {
  rank: number
  username: string
  avatar: string
  balance: number
  profitLoss: number
  bets: number
  winRate: string
  totalProfit: number
}

export const Leaderboard = () => {
  const [players, setPlayers] = useState<Player[]>([])
  const [myRank, setMyRank] = useState(null)

  useEffect(() => {
    const mockPlayers: Player[] = [
      { rank: 1, username: 'Ahmed', avatar: 'https://ui-avatars.com/api?name=Ahmed&background=8538F5&color=FFFFFF', balance: 5230, profitLoss: 2430, bets: 15, winRate: '67%', totalProfit: 2430 },
      { rank: 2, username: 'Sofia', avatar: 'https://ui-avatars.com/api?name=Sofia&background=FF7828&color=FFFFFF', balance: 4810, profitLoss: 1810, bets: 12, winRate: '58%', totalProfit: 1810 },
      { rank: 3, username: 'Carlos', avatar: 'https://ui-avatars.com/api?name=Carlos&background=32105E&color=FFFFFF', balance: 4150, profitLoss: 1150, bets: 8, winRate: '50%', totalProfit: 1150 },
      { rank: 4, username: 'Mariana', avatar: 'https://ui-avatars.com/api?name=Mariana&background=B8A6D9&color=FFFFFF', balance: 3820, profitLoss: 520, bets: 6, winRate: '42%', totalProfit: 520 },
      { rank: 5, username: 'Marcus', avatar: 'https://ui-avatars.com/api?name=Marcus&background=FF7828&color=FFFFFF', balance: 3510, profitLoss: 210, bets: 4, winRate: '35%', totalProfit: 210 }
    ]
    setPlayers(mockPlayers)

    // Check user's rank
    setMyRank(3)
  }, [])

  const podiumClasses = {
    1: 'bg-gradient-to-r from-primary to-vibrant text-white',
    2: 'bg-gradient-to-r from-vibrant to-bright text-primary',
    3: 'bg-gradient-to-r from-bright to-deep text-primary'
  }

  const rankClasses = {
    1: 'text-vibrant',
    2: 'text-vibrant',
    3: 'text-deep',
    default: 'text-primary'
  }

  return (
    <div className="min-h-screen bg-background py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <ELCard className="p-6 mb-8">
          <h2 className="text-3xl font-bold text-primary mb-4">Leaderboard</h2>
          <p className="text-muted">Top players competing for the crown</p>
        </ELCard>

        <ELCard>
          <div className="p-6">
            {/* Podium - Top 3 */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {players.slice(0, 3).map((player) => (
                <div
                  key={player.username}
                  className={`rounded-3xl px-6 py-8 text-center ${podiumClasses[player.rank]} ${rankClasses[player.rank]} font-bold`}
                >
                  {player.rank <= 3 ? (
                    <Star className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
                  ) : null}
                  <p className="text-4xl font-bold">{player.balance}</p>
                  <p className="text-muted mt-2">{player.profitLoss > 0 ? `+${player.profitLoss}` : player.profitLoss}</p>
                </div>
              ))}
            </div>

            {/* Full Leaderboard */}
            <h3 className="text-xl font-medium text-primary mb-4">All Players</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-max">
                <thead>
                  <tr className="border-b border-primary/10">
                    <th className="text-left text-sm font-medium text-muted p-4">Rank</th>
                    <th className="text-left text-sm font-medium text-muted p-4">Player</th>
                    <th className="text-right text-sm font-medium text-muted p-4">Balance</th>
                    <th className="text-right text-sm font-medium text-muted p-4">Profit/Loss</th>
                    <th className="text-right text-sm font-medium text-muted p-4">Bets</th>
                    <th className="text-right text-sm font-medium text-muted p-4">Win Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {players.map((player) => (
                    <tr key={player.username} className="hover:bg-primary/5 transition-colors">
                      <td className="p-4 font-bold text-vibrant">{player.rank}</td>
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={player.avatar}
                          alt={player.username}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <span className="font-medium text-primary">{player.username}</span>
                      </td>
                      <td className="p-4 text-right font-bold text-primary">{player.balance}</td>
                      <td className="p-4 text-right {
                        player.profitLoss > 0 ? 'text-vibrant' : 'text-red-400'
                      }">{player.profitLoss > 0 ? `+${player.profitLoss}` : player.profitLoss}</td>
                      <td className="p-4 text-right">{player.bets}</td>
                      <td className="p-4 text-right">
                        <span className="px-2 py-1 rounded text-xs {
                          player.winRate.includes('%') ? 'text-primary' : 'text-muted'
                        }">
                          {player.winRate}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ELCard>
      </div>
    </div>
  )
}