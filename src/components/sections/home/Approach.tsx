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
        <ol className="relative mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <span
            aria-hidden
            className="via-line-strong absolute top-10 right-8 left-8 hidden h-px bg-linear-to-r from-transparent to-transparent lg:block"
          />
          {approach.steps.map((s, i) => (
            <li key={s.id ?? s.title} className="relative">
              <Reveal delay={i * 0.08} className="card h-full p-7">
                <span
                  className="from-primary to-accent-deep text-surface font-display grid size-12 place-items-center rounded-2xl bg-linear-to-br text-lg font-bold shadow-[0_10px_24px_-10px_rgb(14_74_88/0.7)]"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <h3 className="text-h3 mt-6">{s.title}</h3>
                <p className="text-ink-soft mt-3">{s.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  )
}
