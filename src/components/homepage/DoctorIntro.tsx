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
    <Section tone="cream" labelledBy="doctor-title">
      <Container className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <MediaImage
          media={doctor.portrait}
          size="card"
          sizes="(min-width: 1024px) 32rem, 100vw"
          aspect="aspect-[4/5]"
          placeholderLabel="Ritratto della Dott.ssa da fornire"
        />
        <div>
          <p className="eyebrow">Il medico</p>
          <h2 id="doctor-title" className="text-h2 mt-4">
            {doctor.name}
          </h2>
          <p className="text-taupe-deep mt-2 font-serif text-xl italic">{doctor.role}</p>
          <p className="text-lead text-graphite mt-6">{doctor.summary}</p>
          {credentials.length ? (
            <ul className="border-linen/70 mt-8 space-y-4 border-t pt-8">
              {credentials.map((c) => (
                <li key={c.id ?? c.title} className="flex gap-4">
                  <GraduationCap aria-hidden className="text-taupe mt-1 size-5 shrink-0" />
                  <div>
                    <p className="text-charcoal font-medium">
                      {c.title}
                      {c.inProgress ? (
                        <span className="text-stone ml-2 text-xs font-normal tracking-wide uppercase">
                          in corso
                        </span>
                      ) : null}
                    </p>
                    <p className="text-stone text-sm">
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
