import React, { useEffect, useState } from 'react'
import { useParams, useLocation, Navigate } from 'react-router-dom'
import { ELButton } from '../components/ui/button'
import { ELCard } from '../components/ui/card'
import { Users, Folder, CheckCircle, XClock, Clock, Shield, Heart, Star, LucideIcon } from 'lucide-react'

interface Outcome {
  label: string
  odd: number
  wagers: number
  selected: string | null
}

interface Bet {
  id: string
  title: string
  description: string
  type: string
  outcomes: Outcome[]
  status: 'active' | 'resolved' | 'cancelled'
  creator: string
  createdAt: string
  closingAt: string
  resolutionDeadline: string
  wagers: any[]
}

export const BetDetails = () => {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()

  // Mock bet data - in real app, this would fetch from Supabase by id
  useEffect(() => {
    if (!id) return
    // In production, fetch bet by ID from Supabase
    console.log('Fetching bet details for ID:', id)
  }, [id])

  const bet: Bet = {
    id: id || '1',
    title: 'Will Egypt win tonight?',
    description: 'Ahmed vs Sofia on the big match',
    type: 'YES_NO',
    outcomes: [
      { label: 'YES', odd: 1.8, wagers: 120, selected: null },
      { label: 'NO', odd: 2.2, wagers: 80, selected: null }
    ],
    status: 'active',
    creator: 'Ahmed',
    createdAt: '2026-11-20',
    closingAt: 'Today at 11:59 PM',
    resolutionDeadline: 'Tomorrow at 6:00 PM',
    wagers: []
  }

  // ... rest of component remains the same as before
  // ... (keeping the existing implementation for now)
  
  return (
    <div className="min-h-screen bg-background py-12 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <ELButton
          variant="ghost"
          size="small"
          onClick={() => console.log('Go back')}
          className="mb-6"
        >
          ← Back to Bets
        </ELButton>

        {bet ? (
          <ELCard>
            {/* Bet Header */}
            <div className="p-6 border-b border-primary/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h1 className="font-bold text-2xl text-primary">{bet.title}</h1>
                  <p className="text-muted text-sm">{bet.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted">Created by {bet.creator}</p>
                  <p className="text-xs">{bet.closingAt}</p>
                </div>
              </div>

              {/* Bet Type & Outcomes */}
              <div className="flex gap-4">
                {/* ... outcomes display ... */}
              </div>
            </div>

            {/* Status */}
            <div className="p-4 mb-6 rounded-xl bg-primary/5 border-primary/10">
              <span className="text-sm font-medium text-primary">active</span>
            </div>

            {/* My Wager Section */}
            {bet.status === 'active' && (
              <ELCard className="p-6">
                <h3 className="text-xl font-bold text-primary mb-4">Place Your Wager</h3>
                
                <div className="mb-4">
                  <p className="text-sm text-muted mb-2">Select outcome</p>
                  {bet.outcomes.map((outcome, index) => (
                    <div
                      key={index}
                      className={`px-4 py-2 rounded-lg cursor-pointer transition-all ${false ? 'bg-primary/20 border-primary' : 'hover:bg-primary/10 transition-colors'} ${false ? 'text-primary' : ''}`}
                      onClick={() => console.log('Select outcome')}
                    >
                      <span className="font-medium">{outcome.label}</span>
                      <span className="ml-2 text-vibrant font-bold">{outcome.odd}x</span>
                    </div>
                  ))}
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-primary mb-2">Wager Amount</label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                    required
                  />
                  <p className="text-muted text-xs mt-1">Your balance: 1,000 coins</p>
                </div>

                <div className="mt-4 p-4 bg-primary/5 border-primary/10 rounded-lg">
                  <p className="text-sm text-muted mb-2">Potential Payout</p>
                  <p className="text-2xl font-bold text-vibrant">180</p>
                  <p className="text-muted text-xs">• 100 coins × 1.8x</p>
                </div>

                <ELButton
                  variant="primary"
                  size="large"
                  fullWidth
                  onClick={() => console.log('Place wager')}
                >
                  Place Wager
                </ELButton>
              </ELCard>
            )}

            {/* Resolution Section */}
            {bet.creator === 'Ahmed' && bet.status === 'active' && (
              <ELCard className="p-6 mt-8">
                <h3 className="text-xl font-bold text-primary mb-4">Resolve Bet</h3>
                <p className="text-muted mb-4">Select the winning outcome.</p>
                <div className="space-y-3">
                  {bet.outcomes.map((outcome, index) => (
                    <div key={index} className="p-3 rounded-lg cursor-pointer transition-all bg-primary/5 border-primary/10">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-primary">{outcome.label}</span>
                        <span className="text-sm text-muted">{outcome.wagers} wagers</span>
                      </div>
                      <button
                        onClick={() => console.log('Mark as winner')}
                        className="text-vibrant text-sm hover:underline"
                      >
                        Mark as Winner
                      </button>
                    </div>
                  ))}
                </div>
                <ELButton
                  variant="danger"
                  size="large"
                  fullWidth
                  onClick={() => console.log('Cancel bet')}
                >
                  Cancel Bet & Refund
                </ELButton>
              </ELCard>
            )}

            {/* Winning Animation */}
            {false && (
              <div className="fixed inset-0 bg-black/50 backdrop-blur-zxl z-50 flex items-center justify-center">
                <div className="bg-white/20 rounded-3xl p-8 text-center max-w-md">
                  <h3 className="text-4xl font-bold text-vibrant mb-2">WINNER!</h3>
                  <p className="text-muted mb-6">Congratulations to the winners!</p>
                  <ELButton variant="primary" size="large" onClick={() => console.log('Continue')}>
                    Continue
                  </ELButton>
                </div>
              </div>
            )}
          </ELCard>
        ) : (
          <div>Bet not found</div>
        )}
      </div>
    </div>
  )
}