import { CtaSection } from '@/components/shared/CtaSection'
import { FaqAccordion } from '@/components/shared/FaqAccordion'
import { PageHero } from '@/components/shared/PageHero'
import { RichText } from '@/components/shared/RichText'
import { TreatmentGrid } from '@/components/treatments/TreatmentGrid'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { getTreatments } from '@/lib/data'
import { categoryPath, TREATMENTS_INDEX_PATH } from '@/lib/utilities/paths'
import type { TreatmentCategory } from '@/payload-types'

export async function CategoryTemplate({ category }: { category: TreatmentCategory }) {
  const treatments = await getTreatments({ categoryId: category.id })
  const path = categoryPath(category)
  const crumbs =
    category.urlPlacement === 'root'
      ? [{ label: category.name, href: path }]
      : [
          { label: 'Trattamenti', href: TREATMENTS_INDEX_PATH },
          { label: category.name, href: path },
        ]
  const faqs = (category.faqs ?? []).map((f) => ({ question: f.question, answer: f.answer }))
  const hasIntro = Boolean(category.intro?.root?.children?.length)

  return (
    <>
      <PageHero
        title={category.name}
        eyebrow="Trattamenti"
        intro={<p>{category.shortDescription}</p>}
        crumbs={crumbs}
      />

      <Section labelledBy="category-treatments" spacing="compact">
        <Container>
          <h2 id="category-treatments" className="text-h2">
            {treatments.length ? `Trattamenti · ${category.name}` : category.name}
          </h2>
          <div className="mt-10">
            <TreatmentGrid treatments={treatments} />
          </div>
        </Container>
      </Section>

      {hasIntro ? (
        <Section tone="cream" spacing="compact" labelledBy="category-about">
          <Container size="prose">
            <h2 id="category-about" className="sr-only">
              Approfondimento: {category.name}
            </h2>
            <RichText data={category.intro} />
          </Container>
        </Section>
      ) : null}

      {faqs.length ? (
        <Section labelledBy="category-faq" spacing="compact">
          <Container size="prose">
            <h2 id="category-faq" className="text-h2">
              Domande frequenti
            </h2>
            <FaqAccordion items={faqs} className="mt-8" />
          </Container>
        </Section>
      ) : null}

      <CtaSection context="category" />
    </>
  )
}
