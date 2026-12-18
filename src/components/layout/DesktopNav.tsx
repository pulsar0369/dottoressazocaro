'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utilities/cn'
import type { NavData } from './types'

export function DesktopNav({
  items,
  categories,
  treatmentsHref,
}: Pick<NavData, 'items' | 'categories'> & { treatmentsHref: string }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const wrapRef = useRef<HTMLLIElement>(null)

  // Close the menu on navigation (state adjusted during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <nav aria-label="Navigazione principale" className="hidden xl:block">
      <ul className="flex items-center gap-1">
        {items.map((item) =>
          item.showTreatmentsMenu ? (
            <li key={item.href} ref={wrapRef} className="relative">
              <div className="flex items-center">
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={cn(navLink, isActive(item.href) && navActive, 'pr-1')}
                >
                  {item.label}
                </Link>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  aria-label={`Apri il sottomenu ${item.label}`}
                  onClick={() => setOpen((v) => !v)}
                  className="text-graphite hover:text-charcoal rounded-full p-1.5"
                >
                  <ChevronDown
                    aria-hidden
                    className={cn('size-4 transition-transform', open && 'rotate-180')}
                  />
                </button>
              </div>
              <div
                id={panelId}
                hidden={!open}
                className="border-sand bg-ivory absolute top-full left-1/2 z-50 mt-4 w-[min(44rem,90vw)] -translate-x-1/2 border p-6 shadow-[0_24px_60px_-24px_rgba(42,38,36,0.25)]"
              >
                <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                  {categories.map((c) => (
                    <li key={c.href}>
                      <Link
                        href={c.href}
                        className="group hover:bg-cream block rounded-sm p-3 transition-colors"
                        aria-current={pathname === c.href ? 'page' : undefined}
                      >
                        <span className="text-charcoal block font-serif text-xl">{c.name}</span>
                        <span className="text-stone mt-1 line-clamp-2 block text-sm">
                          {c.description}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={treatmentsHref}
                  className="border-sand text-taupe-deep hover:text-charcoal mt-4 flex items-center gap-2 border-t px-3 pt-4 text-sm font-medium"
                >
                  Tutti i trattamenti <ArrowRight aria-hidden className="size-4" />
                </Link>
              </div>
            </li>
          ) : (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={cn(navLink, isActive(item.href) && navActive)}
              >
                {item.label}
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  )
}

const navLink =
  'inline-flex min-h-11 items-center whitespace-nowrap px-2.5 text-[0.92rem] text-graphite transition-colors hover:text-charcoal'
const navActive = 'text-charcoal underline decoration-taupe decoration-1 underline-offset-[10px]'
