import { Coins } from 'lucide-react'

export function CoinBalance({ balance, label = 'Coins' }: { balance: number; label?: string }) {
  return (
    <div className="balance">
      <span className="balance-coin">
        <Coins size={20} strokeWidth={2} aria-hidden="true" />
      </span>
      <span>
        <span className="balance-value mono">{balance.toLocaleString()}</span>
        <span className="balance-label">{label}</span>
      </span>
    </div>
  )
}
