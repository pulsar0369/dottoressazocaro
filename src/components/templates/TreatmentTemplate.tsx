import Link from 'next/link'
import { CalendarDays, MessageCircle } from 'lucide-react'
import { ArticleCard } from '@/components/articles/ArticleCard'
import { CtaSection } from '@/components/shared/CtaSection'
import { FaqAccordion } from '@/components/shared/FaqAccordion'
import { JsonLd } from '@/components/shared/JsonLd'
import { MedicalDisclaimer } from '@/components/shared/MedicalDisclaimer'
import { PageHero } from '@/components/shared/PageHero'
import { RichText } from '@/components/shared/RichText'
import { TrackView } from '@/components/shared/TrackView'
import { TreatmentGrid } from '@/components/treatments/TreatmentGrid'
import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { MediaImage } from '@/components/ui/MediaImage'
import { Section } from '@/components/ui/Section'
import { getArticlesForTreatment, getSiteSettings } from '@/lib/data'
import { treatmentJsonLd } from '@/lib/seo/jsonld'
import { whatsappHref } from '@/lib/utilities/format'
import {
  categoryPath,
  CONTACT_PATH,
  TREATMENTS_INDEX_PATH,
  treatmentPath,
} from '@/lib/utilities/paths'
import type { Treatment, TreatmentCategory } from '@/payload-types'

export async function TreatmentTemplate({ treatment }: { treatment: Treatment }) {
  const [settings, articles] = await Promise.all([
    getSiteSettings(),
    getArticlesForTreatment(treatment.id),
  ])
  const category =
    typeof treatment.category === 'object' ? (treatment.category as TreatmentCategory) : null
  const related = (treatment.relatedTreatments ?? []).filter(
    (t): t is Treatment => typeof t === 'object' && t !== null && t._status !== 'draft',
  )
  const path = treatmentPath(treatment)
  const crumbs = [
    { label: 'Trattamenti', href: TREATMENTS_INDEX_PATH },
    ...(category ? [{ label: category.name, href: categoryPath(category) }] : []),
    { label: treatment.title, href: path },
  ]
  const sections = treatment.sections ?? []
  const faqs = (treatment.faqs ?? []).map((f) => ({ question: f.question, answer: f.answer }))

  return (
    <>
      <TrackView
        event="treatment_view"
        params={{ treatment: treatment.slug, category: category?.slug ?? '' }}
      />
      <PageHero
        title={treatment.title}
        eyebrow={category?.name}
        intro={<p>{treatment.excerpt}</p>}
        crumbs={crumbs}
      />

      <Container className="grid gap-14 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-20">
        <article className="min-w-0">
          {treatment.featuredImage ? (
            <MediaImage
              media={treatment.featuredImage}
              size="hero"
              priority
              sizes="(min-width: 1024px) 44rem, 100vw"
              aspect="aspect-[16/10]"
              className="mb-12"
            />
          ) : null}

          {sections.length > 1 ? (
            <nav aria-label="In questa pagina" className="border-sand mb-12 border-y py-5">
              <p className="eyebrow mb-3">In questa pagina</p>
              <ol className="grid gap-2 sm:grid-cols-2">
                {sections.map((s, i) => (
                  <li key={s.id ?? i}>
                    <a
                      href={`#sezione-${i + 1}`}
                      className="link-underline text-graphite text-[0.95rem]"
                    >
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}

          <RichText data={treatment.body} />

          {sections.map((s, i) => (
            <section
              key={s.id ?? i}
              id={`sezione-${i + 1}`}
              aria-labelledby={`sezione-${i + 1}-titolo`}
              className="mt-14"
            >
              <h2 id={`sezione-${i + 1}-titolo`} className="text-h3 md:text-[2rem]">
                {s.heading}
              </h2>
              <RichText data={s.content} className="mt-4" />
            </section>
          ))}

          {faqs.length ? (
            <section aria-labelledby="faq-trattamento" className="mt-16">
              <h2 id="faq-trattamento" className="text-h3 md:text-[2rem]">
                Domande frequenti
              </h2>
              <FaqAccordion items={faqs} className="mt-6" />
            </section>
          ) : null}

          <MedicalDisclaimer text={settings.medicalDisclaimer} />
        </article>

        <aside aria-label="Prenotazione" className="lg:sticky lg:top-28 lg:self-start">
          <div className="border-sand bg-cream/60 border p-7">
            <p className="eyebrow">Valutazione medica</p>
            <p className="mt-3 font-serif text-[1.6rem] leading-tight">
              Ogni trattamento inizia con una visita
            </p>
            <p className="text-graphite mt-3 text-[0.95rem]">
              Durante la visita vengono valutate indicazioni, controindicazioni e aspettative
              realistiche.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link
                href={`${CONTACT_PATH}?trattamento=${encodeURIComponent(treatment.title)}`}
                className={buttonClasses('primary', 'md', 'w-full')}
                data-track="appointment_cta_click"
                data-track-label="treatment_sidebar"
              >
                <CalendarDays aria-hidden className="size-4" /> Richiedi una visita
              </Link>
              {settings.whatsapp ? (
                <a
                  href={whatsappHref(
                    settings.whatsapp,
                    `Buongiorno, vorrei informazioni su: ${treatment.title}`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses('secondary', 'md', 'w-full')}
                >
                  <MessageCircle aria-hidden className="size-4" /> Scrivi su WhatsApp
                </a>
              ) : null}
            </div>
          </div>
          {category ? (
            <Link
              href={categoryPath(category)}
              className="text-taupe-deep hover:text-charcoal mt-5 block text-sm"
            >
              ← Tutti i trattamenti: {category.name}
            </Link>
          ) : null}
        </aside>
      </Container>

      {related.length ? (
        <Section tone="cream" labelledBy="related-title" spacing="compact">
          <Container>
            <h2 id="related-title" className="text-h2">
              Trattamenti correlati
            </h2>
            <div className="mt-10">
              <TreatmentGrid treatments={related} />
            </div>
          </Container>
        </Section>
      ) : null}

      {articles.length ? (
        <Section labelledBy="articles-title" spacing="compact">
          <Container>
            <h2 id="articles-title" className="text-h2">
              Approfondimenti
            </h2>
            <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((a) => (
                <li key={a.id}>
                  <ArticleCard article={a} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      <CtaSection context="treatment" />
      <JsonLd data={treatmentJsonLd(treatment, path)} />
    </>
  )
}
