import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass'
}

export default function Card({ className, variant = 'default', children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border',
        variant === 'default' && 'bg-brand-panel border-[#2b3139]',
        variant === 'glass' &&
          'bg-[#111827]/60 backdrop-blur-md border-white/5',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
