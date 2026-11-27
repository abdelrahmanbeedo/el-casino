import React, { useState } from 'react'
import { ELButton } from '../components/ui/button'
import { ELCard } from '../components/ui/card'
import { Users, Folder, CheckCircle, XCircle, Clock, Shield, Heart, Star, LucideIcon } from 'lucide-react'

type BetType = 'YES_NO' | 'OVER_UNDER' | 'MULTIPLE_CHOICE'

interface Outcome {
  label: string
  odd: number
}

export const CreateBet = () => {
  const [betType, setBetType] = useState<'YES_NO' | 'OVER_UNDER' | 'MULTIPLE_CHOICE'>('YES_NO')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [outcomes, setOutcomes] = useState<Outcome[]>([
    { label: 'YES', odd: 1.8 },
    { label: 'NO', odd: 2.2 }
  ])
  const [minWager, setMinWager] = useState('1')
  const [maxWager, setMaxWager] = useState('1000')
  const [closingDate, setClosingDate] = useState(new Date())
  const [resolutionDate, setResolutionDate] = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)) // 7 days later

  const addOutcome = () => {
    setOutcomes([...outcomes, { label: '', odd: 1.5 }])
  }

  const removeOutcome = (index: number) => {
    if (outcomes.length > 2) {
      setOutcomes(outcomes.filter((_, i) => i !== index))
    }
  }

  const handleCreate = () => {
    if (!title || outcomes.length < 2) return
    console.log('Creating bet:', { title, type: betType, outcomes, minWager, maxWager, closingDate: closingDate.toISOString(), resolutionDate: resolutionDate.toISOString() })
  }

  return (
    <div className="min-h-screen bg-background py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <ELCard className="p-6 mb-8">
          <h2 className="text-3xl font-bold text-primary mb-4">Create a Bet</h2>
          <p className="text-muted">Challenge your friends</p>
        </ELCard>

        <ELCard className="p-6">
          <h3 className="text-xl font-bold text-primary mb-6">Bet Details</h3>
          
          {/* Bet Type Selector */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <button
              onClick={() => setBetType('YES_NO')}
              className={`
                px-4 py-2 rounded border-2 border-primary/20 text-sm font-medium transition-all
                ${betType === 'YES_NO' ? 'bg-primary text-primary' : ''}
              `}
            >
              YES / NO
            </button>
            <button
              onClick={() => setBetType('OVER_UNDER')}
              className={`
                px-4 py-2 rounded border-2 border-primary/20 text-sm font-medium transition-all
                ${betType === 'OVER_UNDER' ? 'bg-primary text-primary' : ''}
              `}
            >
              OVER / UNDER
            </button>
            <button
              onClick={() => setBetType('MULTIPLE_CHOICE')}
              className={`
                px-4 py-2 rounded border-2 border-primary/20 text-sm font-medium transition-all
                ${betType === 'MULTIPLE_CHOICE' ? 'bg-primary text-primary' : ''}
              `}
            >
              Multiple Choice
            </button>
          </div>

          {/* Title */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-primary mb-2">Bet Title</label>
            <input
              type="text"
              value={title}
              on={(e: any) => setTitle(e.target.value)}
              placeholder="e.g. Will Egypt win tonight?"
              className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
              required
            />
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-primary mb-2">Description</label>
            <textarea
              rows={3}
              value={description}
              on={(e: any) => setDescription(e.target.value)}
              placeholder="Add more context about the bet"
              className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary resize-none transition-colors"
            ></textarea>
          </div>

          {/* Outcomes */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-primary mb-2">Outcomes</label>
            <p className="text-muted text-xs mb-2">Add outcomes with odds for each option</p>
            <div className="space-y-3">
              {outcomes.map((outcome, index) => (
                <div key={index} className="flex items-center gap-3 rounded-lg bg-primary/10 p-3">
                  <input
                    type="text"
                    value={outcome.label}
                    on={(e: any) => {
                      const newOutcomes = [...outcomes]
                      newOutcomes[index].label = e.target.value
                      setOutcomes(newOutcomes)
                    }}
                    placeholder="Outcome label"
                    className="flex-1 bg-white/20 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                  <input
                    type="number"
                    value={outcome.odd}
                    step="0.1"
                    on={(e: any) => {
                      const newOutcomes = [...outcomes]
                      newOutcomes[index].odd = parseFloat(e.target.value)
                      setOutcomes(newOutcomes)
                    }}
                    min="1"
                    min="1"
                    className="w-24 bg-white/20 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                  <button
                    onClick={() => removeOutcome(index)}
                    className="text-red-400 hover:text-red-300 text-sm"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <ELButton
              variant="secondary"
              size="small"
              onClick={addOutcome}
              className="mt-3"
            >
              Add Outcome
            </ELButton>
          </div>

          {/* Wager Limits */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-primary mb-2">Minimum Wager</label>
              <input
                type="number"
                value={minWager}
                step="1"
                on={(e: any) => setMinWager(e.target.value)}
                min="1"
                className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary"
              />
              <p className="text-muted text-xs">Minimum coins per player</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-2">Maximum Wager</label>
              <input
                type="number"
                value={maxWager}
                step="1"
                on={(e: any) => setMaxWager(e.target.value)}
                min="1"
                className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary"
              />
              <p className="text-muted text-xs">Maximum coins per player</p>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-primary mb-2">Closing Date</label>
              <input
                type="datetime-local"
                value={closingDate.toISOString().slice(0, 16)}
                on={(e: any) => setClosingDate(new Date(e.target.value))}
                className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary mb-2">Resolution Deadline</label>
              <input
                type="datetime-local"
                value={resolutionDate.toISOString().slice(0, 16)}
                on={(e: any) => setResolutionDate(new Date(e.target.value))}
                className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <ELButton
            variant="primary"
            size="large"
            fullWidth
            onClick={handleCreate}
            className="mt-6"
          >
            Create Bet
          </ELButton>
        </ELCard>
      </div>
    </div>
  )
}