import type { ElementType, ReactNode } from 'react'
import { cn } from '@/lib/utilities/cn'

type Props = {
  children: ReactNode
  className?: string
  size?: 'page' | 'prose' | 'wide'
  as?: ElementType
}

export function Container({ children, className, size = 'page', as: Tag = 'div' }: Props) {
  return (
    <Tag
      className={cn(
        'mx-auto w-full px-5 sm:px-8',
        size === 'page' && 'max-w-(--container-page)',
        size === 'prose' && 'max-w-(--container-prose)',
        size === 'wide' && 'max-w-[90rem]',
        className,
      )}
    >
      {children}
    </Tag>
  )
}
