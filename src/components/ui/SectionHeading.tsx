import type { ReactNode } from 'react'
import { cn } from '@/lib/utilities/cn'

type Props = {
  eyebrow?: string | null
  title: ReactNode
  intro?: ReactNode
  id?: string
  align?: 'left' | 'center'
  as?: 'h1' | 'h2'
  className?: string
  tone?: 'light' | 'dark'
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  id,
  align = 'left',
  as: Tag = 'h2',
  className,
  tone = 'light',
}: Props) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow ? (
        <p className={cn('eyebrow mb-4', tone === 'dark' && 'text-line')}>{eyebrow}</p>
      ) : null}
      <Tag
        id={id}
        className={cn(Tag === 'h1' ? 'text-h1' : 'text-h2', tone === 'dark' && 'text-surface')}
      >
        {title}
      </Tag>
      {intro ? (
        <div className={cn('text-lead mt-5', tone === 'dark' ? 'text-line' : 'text-ink-soft')}>
          {intro}
        </div>
      ) : null}
    </div>
  )
}
