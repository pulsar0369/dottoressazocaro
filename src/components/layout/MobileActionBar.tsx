import Link from 'next/link'
import { CalendarDays, MessageCircle, Phone } from 'lucide-react'
import type { NavData } from './types'

/** Sticky quick actions on small screens: call, WhatsApp, book. */
export function MobileActionBar({ nav }: { nav: NavData }) {
  const item =
    'flex flex-1 flex-col items-center justify-center gap-1 py-2.5 text-[0.72rem] font-medium tracking-wide'
  return (
    <nav
      aria-label="Azioni rapide"
      className="border-sand bg-ivory/97 fixed inset-x-0 bottom-0 z-30 flex border-t pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
    >
      {nav.phone ? (
        <a href={nav.phone.href} className={`${item} text-charcoal`}>
          <Phone aria-hidden className="text-taupe-deep size-5" /> Chiama
        </a>
      ) : null}
      {nav.whatsappHref ? (
        <a
          href={nav.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`${item} text-charcoal`}
        >
          <MessageCircle aria-hidden className="text-taupe-deep size-5" /> WhatsApp
        </a>
      ) : null}
      <Link
        href={nav.cta.href}
        className={`${item} bg-espresso text-ivory`}
        data-track="appointment_cta_click"
        data-track-label="mobile_bar"
      >
        <CalendarDays aria-hidden className="size-5" /> Prenota
      </Link>
    </nav>
  )
}
