import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'
import { ArticleCard } from '@/components/articles/ArticleCard'
import { CtaSection } from '@/components/shared/CtaSection'
import { FaqAccordion } from '@/components/shared/FaqAccordion'
import { JsonLd } from '@/components/shared/JsonLd'
import { MedicalDisclaimer } from '@/components/shared/MedicalDisclaimer'
import { PageHero } from '@/components/shared/PageHero'
import { RichText } from '@/components/shared/RichText'
import { TreatmentCard } from '@/components/treatments/TreatmentCard'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { getArticles, getSiteSettings } from '@/lib/data'
import { articleJsonLd } from '@/lib/seo/jsonld'
import { formatDate, readingMinutes } from '@/lib/utilities/format'
import { articlePath, BLOG_INDEX_PATH, DOCTOR_PATH } from '@/lib/utilities/paths'
import type { Article, Treatment } from '@/payload-types'
import Link from 'next/link'

export async function ArticleTemplate({ article }: { article: Article }) {
  const [settings, recent] = await Promise.all([getSiteSettings(), getArticles(1, 4)])
  const path = articlePath(article)
  const minutes = readingMinutes(convertLexicalToPlaintext({ data: article.content as never }))
  const related = (article.relatedTreatments ?? []).filter(
    (t): t is Treatment => typeof t === 'object' && t !== null && t._status !== 'draft',
  )
  const more = recent.docs.filter((a) => a.id !== article.id).slice(0, 3)
  const faqs = (article.faqs ?? []).map((f) => ({ question: f.question, answer: f.answer }))

  return (
    <>
      <PageHero
        title={article.title}
        eyebrow="Blog"
        crumbs={[
          { label: 'Blog', href: BLOG_INDEX_PATH },
          { label: article.title, href: path },
        ]}
        intro={
          <p className="text-stone text-base">
            <Link href={DOCTOR_PATH} className="link-underline text-graphite">
              {article.authorName || 'Dott.ssa Gaia Zocaro'}
            </Link>
            {' · '}
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            {' · '}
            {minutes} min di lettura
          </p>
        }
      />
      <Container size="prose" className="py-14 md:py-20">
        <article>
          <p className="text-lead text-charcoal mb-10">{article.excerpt}</p>
          <RichText data={article.content} />
          {faqs.length ? (
            <section aria-labelledby="faq-articolo" className="mt-14">
              <h2 id="faq-articolo" className="text-h3 md:text-[2rem]">
                Domande frequenti
              </h2>
              <FaqAccordion items={faqs} className="mt-6" />
            </section>
          ) : null}
          <MedicalDisclaimer text={settings.medicalDisclaimer} />
        </article>
      </Container>

      {related.length ? (
        <Section tone="cream" spacing="compact" labelledBy="article-treatments">
          <Container>
            <h2 id="article-treatments" className="text-h2">
              Trattamenti collegati
            </h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {related.map((t) => (
                <li key={t.id}>
                  <TreatmentCard treatment={t} />
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {more.length ? (
        <Section spacing="compact" labelledBy="more-articles">
          <Container>
            <h2 id="more-articles" className="text-h2">
              Altri articoli
            </h2>
            <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((a) => (
                <li key={a.id}>
                  <ArticleCard article={a} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      <CtaSection context="article" />
      <JsonLd data={articleJsonLd(article, path)} />
    </>
  )
}
