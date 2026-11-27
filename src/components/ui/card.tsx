import React from 'react'

export interface ELCardProps {
  className?: string
  children: React.ReactNode
  elevation?: 'sm' | 'md' | 'lg'
}

export const ELCard = ({
  className,
  children,
  elevation = 'md'
}: ELCardProps) => {
  const elevationStyles = {
    sm: 'shadow-[0_4px_20px_rgba(130,38,245,0.3)]',
    md: 'shadow-[0_8px_30px_rgba(130,38,245,0.25)] lg:shadow-[0_12px_40px_rgba(130,38,245,0.2)]',
    lg: 'shadow-[0_12px_40px_rgba(130,38,245,0.3)]'
  }

  return (
    <div
      className={`rounded-2xl bg-card border border-primary/10 ${elevationStyles[elevation]} ${className} transition-all hover:border-primary/20`}
    >
      {children}
    </div>
  )
}