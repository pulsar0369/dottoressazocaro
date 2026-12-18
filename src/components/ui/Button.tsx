import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utilities/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'light'
type Size = 'md' | 'lg' | 'sm'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-sans font-medium tracking-wide transition-[background-color,color,border-color,transform] duration-300 ease-(--ease-soft) disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]'

const variants: Record<Variant, string> = {
  primary: 'bg-espresso text-ivory hover:bg-charcoal',
  secondary:
    'border border-charcoal/25 text-charcoal hover:border-charcoal hover:bg-charcoal hover:text-ivory',
  ghost:
    'text-charcoal underline decoration-taupe/50 underline-offset-[6px] hover:decoration-charcoal',
  light: 'bg-ivory text-espresso hover:bg-cream',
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
