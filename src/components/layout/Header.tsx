import Link from 'next/link'
import { Phone } from 'lucide-react'
import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { TREATMENTS_INDEX_PATH } from '@/lib/utilities/paths'
import { Brand } from './Brand'
import { DesktopNav } from './DesktopNav'
import { MobileMenu } from './MobileMenu'
import type { NavData } from './types'

export function Header({ nav }: { nav: NavData }) {
  return (
    <header className="border-line/70 bg-surface/90 supports-[backdrop-filter]:bg-surface/70 sticky top-0 z-40 border-b backdrop-blur-xl backdrop-saturate-150">
      <Container className="flex h-20 items-center justify-between gap-6">
        <Brand name={nav.brand.name} tagline={nav.brand.tagline} />
        <DesktopNav
          items={nav.items}
          categories={nav.categories}
          treatmentsHref={TREATMENTS_INDEX_PATH}
        />
        <div className="flex items-center gap-2">
          {nav.phone ? (
            <a
              href={nav.phone.href}
              className="text-ink-soft hover:text-ink hidden items-center gap-2 px-3 text-sm whitespace-nowrap 2xl:inline-flex"
            >
              <Phone aria-hidden className="text-accent size-4" />
              <span>{nav.phone.display}</span>
            </a>
          ) : null}
          <div className="hidden sm:block">
            <Link
              href={nav.cta.href}
              className={buttonClasses('primary', 'sm', 'whitespace-nowrap')}
              data-track="appointment_cta_click"
              data-track-label="header"
            >
              {nav.cta.label}
            </Link>
          </div>
          <MobileMenu {...nav} />
        </div>
      </Container>
    </header>
  )
}
