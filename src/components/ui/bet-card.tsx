import { Link } from 'react-router-dom'
import type { Bet } from '../../lib/types'
import { Countdown } from './countdown'

type Props = {
  bet: Bet
  groupName?: string
  feature?: boolean
}

export function BetCard({ bet, groupName, feature = false }: Props) {
  const active = bet.status === 'active'

  return (
    <Link to={`/bet/${bet.id}`} className={`bet-card${feature ? ' bet-card--feature' : ''}`}>
      <div className="bet-card-head">
        <span className={`chip${active ? ' chip--live' : ''}`}>{groupName || 'Bet'}</span>
        <Countdown iso={bet.closes_at} />
      </div>

      <h3 className="bet-card-title">{bet.title}</h3>

      <div className="outcome-list">
        {bet.outcomes.map((outcome, index) => (
          <span key={outcome} className={`outcome-chip${bet.winning_outcome === outcome ? ' outcome-chip--winner' : ''}`}>
            {outcome} <b>{bet.odds[index]}x</b>
          </span>
        ))}
      </div>

      <div className="bet-card-foot">
        <span>Min {bet.min_wager} coins</span>
        <span>
          {active
            ? 'Betting open'
            : bet.status === 'resolved'
              ? `Winner: ${bet.winning_outcome}`
              : 'Refunded'}
        </span>
      </div>
    </Link>
  )
}
