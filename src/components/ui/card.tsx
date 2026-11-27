import type { HTMLAttributes, ReactNode } from 'react'

type Props = HTMLAttributes<HTMLDivElement> & { children: ReactNode }

export function ELCard({ className = '', children, ...rest }: Props) {
  return (
    <div
      {...rest}
      className={`rounded-3xl border border-primary/20 bg-card/90 p-6 shadow-[0_18px_40px_rgba(0,0,0,0.35)] backdrop-blur ${className}`}
    >
      {children}
    </div>
  )
}
