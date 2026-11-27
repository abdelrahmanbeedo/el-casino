import type { HTMLAttributes, ReactNode } from 'react'

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
  interactive?: boolean
}

export function ELCard({ className = '', children, interactive = false, ...rest }: Props) {
  return (
    <div
      {...rest}
      className={['surface', interactive ? 'card' : '', className].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  )
}
