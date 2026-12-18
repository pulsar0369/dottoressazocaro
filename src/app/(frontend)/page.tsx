import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'

import { Approach } from '@/components/sections/home/Approach'
import { DoctorIntro } from '@/components/sections/home/DoctorIntro'
import { Hero } from '@/components/sections/home/Hero'
import { Location } from '@/components/sections/home/Location'
import { Trust } from '@/components/sections/home/Trust'
import { CtaSection } from '@/components/shared/CtaSection'
import { FaqAccordion } from '@/components/shared/FaqAccordion'
import { CategoryCard } from '@/components/treatments/CategoryCard'
import { TreatmentGrid } from '@/components/treatments/TreatmentGrid'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import {
  getCategories,
  getDoctorProfile,
  getHomepage,
  getSiteSettings,
  getTreatments,
} from '@/lib/data'
import { buildMetadata } from '@/lib/seo/metadata'
import { TREATMENTS_INDEX_PATH } from '@/lib/utilities/paths'
import type { Faq, Treatment, TreatmentCategory } from '@/payload-types'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const [home, settings] = await Promise.all([getHomepage(), getSiteSettings()])
  return buildMetadata({
    title: home.hero.heading,
    description: home.hero.subheading,
    path: '/',
    meta: home.meta,
    fallbackImage: home.hero.image,
    settings,
  })
}

export default async function HomePage() {
  const [home, settings, doctor, categories, allTreatments] = await Promise.all([
    getHomepage(),
    getSiteSettings(),
    getDoctorProfile(),
    getCategories(),
    getTreatments(),
  ])

  const objects = <T,>(arr: (number | T)[] | null | undefined) =>
    (arr ?? []).filter((x): x is T => typeof x === 'object' && x !== null)

  const featuredCategories = objects<TreatmentCategory>(home.featuredCategories)
  const shownCategories = featuredCategories.length ? featuredCategories : categories

  const pickedTreatments = objects<Treatment>(home.featuredTreatments).filter(
    (t) => t._status !== 'draft',
  )
  const featured = (
    pickedTreatments.length ? pickedTreatments : allTreatments.filter((t) => t.featured)
  ).slice(0, 6)

  const countFor = (id: number) =>
    allTreatments.filter(
      (t) => (typeof t.category === 'object' ? t.category?.id : t.category) === id,
    ).length

  const faqs = objects<Faq>(home.faqs)

  return (
    <>
      <Hero hero={home.hero} settings={settings} />

      {home.intro?.heading ? (
        <Section spacing="compact" labelledBy="intro-title" className="border-line border-t">
          <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <SectionHeading
              id="intro-title"
              eyebrow={home.intro.eyebrow}
              title={home.intro.heading}
            />
            <p className="text-lead text-ink-soft self-end whitespace-pre-line">
              {home.intro.body}
            </p>
          </Container>
        </Section>
      ) : null}

      {shownCategories.length ? (
        <Section tone="surface" labelledBy="categories-title" className="pt-0 md:pt-0">
          <Container>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading
                id="categories-title"
                eyebrow="Trattamenti"
                title="Aree di intervento"
                intro="Trattamenti di medicina estetica per viso e corpo, terapia del dolore e criolipolisi, sempre preceduti da una visita medica."
              />
              <ButtonLink href={TREATMENTS_INDEX_PATH} variant="ghost" className="shrink-0">
                Tutti i trattamenti <ArrowRight aria-hidden className="size-4" />
              </ButtonLink>
            </div>
            <ul className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {shownCategories.map((c, i) => (
                <li key={c.id}>
                  <Reveal delay={(i % 3) * 0.06} className="h-full">
                    <CategoryCard category={c} index={i} count={countFor(c.id)} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      <DoctorIntro doctor={doctor} />

      {featured.length ? (
        <Section labelledBy="featured-title">
          <Container>
            <SectionHeading
              id="featured-title"
              eyebrow="In evidenza"
              title="Trattamenti selezionati"
            />
            <div className="mt-12">
              <TreatmentGrid treatments={featured} />
            </div>
          </Container>
        </Section>
      ) : null}

      <Approach approach={home.approach} />
      <Trust trust={home.trust} />

      {faqs.length ? (
        <Section labelledBy="faq-title">
          <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHeading id="faq-title" eyebrow="Domande frequenti" title="Prima della visita" />
            <FaqAccordion items={faqs.map((f) => ({ question: f.question, answer: f.answer }))} />
          </Container>
        </Section>
      ) : null}

      <CtaSection context="home" />
      <Location settings={settings} />
    </>
  )
}
