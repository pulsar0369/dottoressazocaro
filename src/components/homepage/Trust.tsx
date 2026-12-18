import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import type { Homepage } from '@/payload-types'

export function Trust({ trust }: { trust: Homepage['trust'] }) {
  if (!trust?.items?.length) return null
  return (
    <Section tone="cream" spacing="compact" labelledBy="trust-title">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 id="trust-title" className="text-h2">
          {trust.heading}
        </h2>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {trust.items.map((t) => (
            <div key={t.id ?? t.title} className="border-t border-linen pt-5">
              <dt className="font-serif text-[1.45rem] text-charcoal">{t.title}</dt>
              <dd className="mt-2 text-graphite">{t.text}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </Section>
  )
}
