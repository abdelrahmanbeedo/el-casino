import React from 'react'
import { DollarSign } from 'lucide-react'

export interface CoinBalanceProps {
  balance: number
  className?: string
}

export const CoinBalance = ({
  balance,
  className
}: CoinBalanceProps) => {
  const formatted = balance.toLocaleString()

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <DollarSign className="w-6 h-6 text-vibrant" />
      <span className="text-xl font-bold text-primary">{formatted}</span>
      <span className="w-4 h-4 text-muted ml-1" />
      <span className="text-sm text-muted ml-1">coins</span>
    </div>
  )
}