import type { ReactNode } from 'react'
import { cn } from '@/lib/utilities/cn'

type Props = {
  children: ReactNode
  tone?: 'ivory' | 'cream' | 'dark'
  spacing?: 'default' | 'compact' | 'none'
  className?: string
  id?: string
  labelledBy?: string
}

export function Section({
  children,
  tone = 'ivory',
  spacing = 'default',
  className,
  id,
  labelledBy,
}: Props) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        tone === 'ivory' && 'bg-ivory',
        tone === 'cream' && 'bg-cream',
        tone === 'dark' && 'bg-espresso text-ivory [&_h2]:text-ivory [&_h3]:text-ivory',
        spacing === 'default' && 'py-20 md:py-28',
        spacing === 'compact' && 'py-14 md:py-20',
        className,
      )}
    >
      {children}
    </section>
  )
}
