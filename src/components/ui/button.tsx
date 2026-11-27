import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'small' | 'medium' | 'large'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  children: ReactNode
  fullWidth?: boolean
}

const variants: Record<Variant, string> = {
  primary: 'bg-vibrant text-white shadow-[0_6px_0_#c24e12] hover:-translate-y-0.5 hover:shadow-[0_8px_0_#c24e12] active:translate-y-1 active:shadow-[0_2px_0_#c24e12]',
  secondary: 'bg-primary text-white shadow-[0_6px_0_#5a20ad] hover:-translate-y-0.5 hover:shadow-[0_8px_0_#5a20ad] active:translate-y-1 active:shadow-[0_2px_0_#5a20ad]',
  ghost: 'bg-white/10 text-white border border-white/15 hover:bg-white/20',
  danger: 'bg-red-500/20 text-red-300 border border-red-400/30 hover:bg-red-500/30',
}

const sizes: Record<Size, string> = {
  small: 'px-4 py-2 text-sm',
  medium: 'px-6 py-3 text-base',
  large: 'px-8 py-4 text-lg',
}

export function ELButton({ variant = 'primary', size = 'medium', fullWidth, className = '', children, ...rest }: Props) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold tracking-wide transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  )
}
