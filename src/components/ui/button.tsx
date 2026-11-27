import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'coin' | 'danger'
type Size = 'small' | 'medium' | 'large'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  children: ReactNode
  fullWidth?: boolean
}

export function ELButton({ variant = 'primary', size = 'medium', fullWidth, className = '', children, ...rest }: Props) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size === 'small' ? 'btn--sm' : size === 'large' ? 'btn--lg' : '',
    fullWidth ? 'btn--block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button {...rest} className={classes}>
      {children}
    </button>
  )
}
