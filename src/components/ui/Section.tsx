import type { ReactNode } from 'react'
import { cn } from '@/lib/utilities/cn'

type Props = {
  children: ReactNode
  tone?: 'surface' | 'tint' | 'dark'
  spacing?: 'default' | 'compact' | 'none'
  className?: string
  id?: string
  labelledBy?: string
}

export function Section({
  children,
  tone = 'surface',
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
        tone === 'surface' && 'bg-surface',
        tone === 'tint' && 'bg-tint',
        tone === 'dark' &&
          'from-primary-deep to-primary text-surface [&_h2]:text-surface [&_h3]:text-surface bg-linear-to-br',
        spacing === 'default' && 'py-20 md:py-28',
        spacing === 'compact' && 'py-14 md:py-20',
        className,
      )}
    >
      {children}
    </section>
  )
}
