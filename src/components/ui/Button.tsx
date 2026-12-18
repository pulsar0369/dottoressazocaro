import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utilities/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'light'
type Size = 'md' | 'lg' | 'sm'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-sans font-semibold transition-[background-color,color,border-color,box-shadow,transform] duration-300 ease-(--ease-soft) disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]'

const variants: Record<Variant, string> = {
  primary:
    'bg-linear-to-br from-primary to-accent-deep text-surface shadow-[0_10px_30px_-12px_rgb(14_74_88/0.7)] hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-12px_rgb(14_74_88/0.8)]',
  secondary:
    'border border-line-strong bg-white/70 text-ink backdrop-blur hover:border-primary hover:text-primary hover:-translate-y-0.5',
  ghost:
    'text-accent-deep underline decoration-accent/50 underline-offset-[6px] hover:decoration-accent-deep',
  light: 'bg-surface text-primary hover:bg-white hover:-translate-y-0.5',
}

const sizes: Record<Size, string> = {
  sm: 'min-h-10 px-4 text-sm',
  md: 'min-h-12 px-6 text-[0.95rem]',
  lg: 'min-h-14 px-8 text-base',
}

export const buttonClasses = (
  variant: Variant = 'primary',
  size: Size = 'md',
  className?: string,
) => cn(base, variants[variant], variant !== 'ghost' && sizes[size], className)

type LinkProps = Omit<ComponentProps<typeof Link>, 'className'> & {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}

/** Internal or external link styled as a button. */
export function ButtonLink({ variant, size, className, href, children, ...rest }: LinkProps) {
  const h = typeof href === 'string' ? href : ''
  if (h.startsWith('http') || h.startsWith('tel:') || h.startsWith('mailto:')) {
    const external = h.startsWith('http')
    return (
      <a
        href={h}
        className={buttonClasses(variant, size, className)}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...(rest as ComponentProps<'a'>)}
      >
        {children}
      </a>
    )
  }
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} {...rest}>
      {children}
    </Link>
  )
}
