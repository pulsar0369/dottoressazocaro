'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { Menu, X, Phone, MessageCircle } from 'lucide-react'
import { buttonClasses } from '@/components/ui/Button'
import type { NavData } from './types'

/** Uses the native <dialog> element: focus trapping, Escape and inert background for free. */
export function MobileMenu({ items, categories, cta, phone, whatsappHref, brand }: NavData) {
  const ref = useRef<HTMLDialogElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    ref.current?.close()
  }, [pathname])

  const open = () => {
    ref.current?.showModal()
    document.documentElement.style.overflow = 'hidden'
  }
  const close = () => ref.current?.close()

  return (
    <div className="xl:hidden">
      <button
        type="button"
        onClick={open}
        className="text-charcoal hover:bg-cream inline-flex size-11 items-center justify-center rounded-full"
        aria-label="Apri il menu"
        aria-haspopup="dialog"
      >
        <Menu aria-hidden className="size-6" />
      </button>
      <dialog
        ref={ref}
        aria-label="Menu"
        onClose={() => (document.documentElement.style.overflow = '')}
        className="bg-ivory text-charcoal backdrop:bg-charcoal/40 m-0 h-dvh max-h-none w-full max-w-none p-0 open:flex open:flex-col"
      >
        <div className="border-sand flex items-center justify-between border-b px-5 py-4">
          <span className="font-serif text-xl">{brand.name}</span>
          <button
            type="button"
            onClick={close}
            className="hover:bg-cream inline-flex size-11 items-center justify-center rounded-full"
            aria-label="Chiudi il menu"
            autoFocus
          >
            <X aria-hidden className="size-6" />
          </button>
        </div>
        <nav aria-label="Navigazione mobile" className="flex-1 overflow-y-auto px-5 py-6">
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className="block py-3 font-serif text-[1.75rem] leading-tight"
                >
                  {item.label}
                </Link>
                {item.showTreatmentsMenu && categories.length > 0 ? (
                  <ul className="border-sand mb-3 ml-1 border-l pl-4">
                    {categories.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          onClick={close}
                          className="text-graphite block py-2 text-[0.98rem]"
                        >
                          {c.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-sand space-y-3 border-t px-5 py-5">
          <Link
            href={cta.href}
            onClick={close}
            className={buttonClasses('primary', 'lg', 'w-full')}
            data-track="appointment_cta_click"
            data-track-label="mobile_menu"
          >
            {cta.label}
          </Link>
          <div className="grid grid-cols-2 gap-3">
            {phone ? (
              <a href={phone.href} className={buttonClasses('secondary', 'md', 'w-full')}>
                <Phone aria-hidden className="size-4" /> Chiama
              </a>
            ) : null}
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses('secondary', 'md', 'w-full')}
              >
                <MessageCircle aria-hidden className="size-4" /> WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </dialog>
    </div>
  )
}
