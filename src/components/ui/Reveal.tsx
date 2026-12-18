import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utilities/cn'

/**
 * Fade-up as content scrolls into view, done with a CSS scroll-driven animation
 * (`animation-timeline: view()`), so it needs no JavaScript. Content is always
 * visible: without JS, in browsers that lack support, and for
 * prefers-reduced-motion (see `.reveal` in globals.css).
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  /** Stagger, in seconds (mapped to a later start of the animation range). */
  delay?: number
  className?: string
}) {
  const style = { '--reveal-offset': `${Math.round(delay * 60)}%` } as CSSProperties
  return (
    <div className={cn('reveal', className)} style={style}>
      {children}
    </div>
  )
}
