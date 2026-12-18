import { BadgeCheck } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import type { Homepage } from '@/payload-types'

export function Trust({ trust }: { trust: Homepage['trust'] }) {
  if (!trust?.items?.length) return null
  return (
    <Section tone="tint" spacing="compact" labelledBy="trust-title">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 id="trust-title" className="text-h2">
          {trust.heading}
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          {trust.items.map((t) => (
            <div key={t.id ?? t.title} className="card p-6">
              <dt className="text-ink font-display flex items-center gap-3 text-lg font-semibold">
                <BadgeCheck aria-hidden className="text-accent-deep size-5 shrink-0" />
                {t.title}
              </dt>
              <dd className="text-ink-soft mt-2">{t.text}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </Section>
  )
}
