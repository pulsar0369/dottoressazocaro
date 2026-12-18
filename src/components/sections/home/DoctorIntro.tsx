import { ArrowRight, GraduationCap } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { MediaImage } from '@/components/ui/MediaImage'
import { Section } from '@/components/ui/Section'
import type { DoctorProfile } from '@/payload-types'
import { DOCTOR_PATH } from '@/lib/utilities/paths'

export function DoctorIntro({ doctor }: { doctor: DoctorProfile }) {
  const credentials = (doctor.credentials ?? []).slice(0, 3)
  return (
    <Section tone="tint" labelledBy="doctor-title" className="overflow-hidden">
      <Container className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="relative">
          <div
            aria-hidden
            className="from-glow/60 to-blush/70 absolute -inset-4 -z-0 rotate-3 rounded-[2.5rem] bg-linear-to-br blur-[1px]"
          />
          <MediaImage
            media={doctor.portrait}
            size="card"
            sizes="(min-width: 1024px) 32rem, 100vw"
            aspect="aspect-[4/5]"
            className="relative rounded-[2rem] shadow-(--shadow-lift)"
            placeholderLabel="Ritratto della Dott.ssa da fornire"
          />
        </div>
        <div>
          <p className="eyebrow">Il medico</p>
          <h2 id="doctor-title" className="text-h2 mt-4">
            {doctor.name}
          </h2>
          <p className="text-accent-deep font-display mt-2 text-lg font-medium">{doctor.role}</p>
          <p className="text-lead text-ink-soft mt-6">{doctor.summary}</p>
          {credentials.length ? (
            <ul className="mt-8 grid gap-3">
              {credentials.map((c) => (
                <li
                  key={c.id ?? c.title}
                  className="flex gap-4 rounded-2xl bg-white/80 p-4 shadow-(--shadow-soft)"
                >
                  <span className="bg-tint text-accent-deep grid size-10 shrink-0 place-items-center rounded-xl">
                    <GraduationCap aria-hidden className="size-5" />
                  </span>
                  <div>
                    <p className="text-ink font-medium">
                      {c.title}
                      {c.inProgress ? (
                        <span className="text-muted ml-2 text-xs font-normal tracking-wide uppercase">
                          in corso
                        </span>
                      ) : null}
                    </p>
                    <p className="text-muted text-sm">
                      {[c.institution, c.period].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
          <ButtonLink href={DOCTOR_PATH} variant="secondary" className="mt-10">
            Conosci la Dott.ssa Zocaro <ArrowRight aria-hidden className="size-4" />
          </ButtonLink>
        </div>
      </Container>
    </Section>
  )
}
