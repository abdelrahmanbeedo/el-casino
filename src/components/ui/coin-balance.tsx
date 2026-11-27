import { Coins } from 'lucide-react'

export function CoinBalance({ balance, label = 'Coins' }: { balance: number; label?: string }) {
  return (
    <div className="inline-flex items-center gap-3 rounded-2xl border border-bright/30 bg-gradient-to-br from-bright/20 to-vibrant/10 px-5 py-3">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-bright text-deep shadow-[0_0_20px_rgba(255,217,61,0.45)]">
        <Coins className="h-5 w-5" />
      </span>
      <span>
        <span className="block text-2xl font-black leading-none text-bright">{balance.toLocaleString()}</span>
        <span className="text-xs uppercase tracking-widest text-muted">{label}</span>
      </span>
    </div>
  )
}
