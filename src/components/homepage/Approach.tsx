import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/ui/Reveal'
import type { Homepage } from '@/payload-types'

export function Approach({ approach }: { approach: Homepage['approach'] }) {
  if (!approach?.steps?.length) return null
  return (
    <Section labelledBy="approach-title">
      <Container>
        <SectionHeading id="approach-title" eyebrow={approach.eyebrow} title={approach.heading} />
        <ol className="mt-14 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
          {approach.steps.map((s, i) => (
            <li key={s.id ?? s.title}>
              <Reveal delay={i * 0.08}>
                <span className="font-serif text-5xl text-linen italic" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-4 text-h3">{s.title}</h3>
                <p className="mt-3 text-graphite">{s.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  )
}
