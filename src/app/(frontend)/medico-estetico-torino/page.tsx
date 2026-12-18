import type { Metadata } from 'next'
import { GraduationCap, Stethoscope } from 'lucide-react'
import { CtaSection } from '@/components/shared/CtaSection'
import { JsonLd } from '@/components/shared/JsonLd'
import { PageHero } from '@/components/shared/PageHero'
import { RichText } from '@/components/shared/RichText'
import { Container } from '@/components/ui/Container'
import { MediaImage } from '@/components/ui/MediaImage'
import { Section } from '@/components/ui/Section'
import { getDoctorProfile, getSiteSettings } from '@/lib/data'
import { physicianJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { DOCTOR_PATH } from '@/lib/utilities/paths'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const [doctor, settings] = await Promise.all([getDoctorProfile(), getSiteSettings()])
  return buildMetadata({
    title: doctor.headline,
    description: doctor.summary,
    path: DOCTOR_PATH,
    meta: doctor.meta,
    fallbackImage: doctor.portrait,
    settings,
  })
}

export default async function DoctorPage() {
  const [doctor, settings] = await Promise.all([getDoctorProfile(), getSiteSettings()])
  return (
    <>
      <PageHero
        title={doctor.headline}
        eyebrow="Chi sono"
        intro={<p>{doctor.role}</p>}
        crumbs={[{ label: 'Chi sono', href: DOCTOR_PATH }]}
      />

      <Container className="grid gap-14 py-14 md:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <MediaImage
            media={doctor.portrait}
            size="card"
            priority
            sizes="(min-width: 1024px) 28rem, 100vw"
            aspect="aspect-[4/5]"
            placeholderLabel="Ritratto professionale da fornire"
          />
          {doctor.quote?.text ? (
            <figure className="border-accent mt-8 border-l pl-5">
              <blockquote className="text-ink font-display text-[1.45rem] leading-snug">
                “{doctor.quote.text}”
              </blockquote>
              {doctor.quote.author ? (
                <figcaption className="text-muted mt-2 text-sm">— {doctor.quote.author}</figcaption>
              ) : null}
            </figure>
          ) : null}
        </div>
        <div>
          <p className="text-lead text-ink">{doctor.summary}</p>
          <RichText data={doctor.bio} className="mt-8" />
        </div>
      </Container>

      {doctor.approachPoints?.length ? (
        <Section tone="tint" labelledBy="approach-title" spacing="compact">
          <Container>
            <h2 id="approach-title" className="text-h2">
              {doctor.approachHeading || 'Il mio approccio'}
            </h2>
            <ul className="mt-12 grid gap-10 md:grid-cols-3">
              {doctor.approachPoints.map((pt) => (
                <li key={pt.id ?? pt.title} className="border-line-strong border-t pt-6">
                  <h3 className="text-h3">{pt.title}</h3>
                  <p className="text-ink-soft mt-3">{pt.text}</p>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {doctor.firstVisit?.root?.children?.length ? (
        <Section labelledBy="first-visit-title" spacing="compact">
          <Container size="prose">
            <h2 id="first-visit-title" className="text-h2">
              La prima visita specialistica
            </h2>
            <RichText data={doctor.firstVisit} className="mt-6" />
          </Container>
        </Section>
      ) : null}

      {doctor.credentials?.length ? (
        <Section tone="tint" labelledBy="credentials-title" spacing="compact">
          <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <h2 id="credentials-title" className="text-h2">
              Formazione e titoli accademici
            </h2>
            <div>
              <ol className="border-line-strong relative space-y-10 border-l pl-8">
                {doctor.credentials.map((c) => (
                  <li key={c.id ?? c.title} className="relative">
                    <span
                      aria-hidden
                      className="bg-surface ring-line-strong absolute top-1 -left-[2.6rem] flex size-5 items-center justify-center rounded-full ring-1"
                    >
                      <GraduationCap className="text-accent-deep size-3" />
                    </span>
                    <p className="text-muted text-xs font-medium tracking-wide uppercase">
                      {c.period}
                    </p>
                    <h3 className="font-display mt-1 text-[1.45rem] leading-snug">
                      {c.title}
                      {c.inProgress ? (
                        <span className="text-accent-deep ml-2 align-middle font-sans text-xs tracking-wide uppercase">
                          in corso
                        </span>
                      ) : null}
                    </h3>
                    <p className="text-ink-soft mt-1">
                      {[c.institution, c.detail].filter(Boolean).join(' · ')}
                    </p>
                  </li>
                ))}
              </ol>
              {doctor.experience?.length ? (
                <div className="mt-14">
                  <h3 className="text-h3">Esperienza professionale</h3>
                  <ul className="mt-5 space-y-3">
                    {doctor.experience.map((e) => (
                      <li key={e.id ?? e.role} className="text-ink-soft flex gap-3">
                        <Stethoscope aria-hidden className="text-accent mt-1 size-4 shrink-0" />
                        <span>
                          {[e.role, e.organisation, e.period].filter(Boolean).join(' · ')}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </Container>
        </Section>
      ) : null}

      <CtaSection context="doctor_profile" title="Prenota una visita con la Dott.ssa Zocaro" />
      <JsonLd data={physicianJsonLd(settings, doctor)} />
    </>
  )
}
