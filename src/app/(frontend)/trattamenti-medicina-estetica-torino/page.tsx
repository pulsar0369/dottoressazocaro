import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CtaSection } from '@/components/shared/CtaSection'
import { PageHero } from '@/components/shared/PageHero'
import { TreatmentGrid } from '@/components/treatments/TreatmentGrid'
import { Container } from '@/components/ui/Container'
import { getCategories, getPageBySlug, getSiteSettings, getTreatments } from '@/lib/data'
import { buildMetadata } from '@/lib/seo/metadata'
import { categoryPath, TREATMENTS_INDEX_PATH } from '@/lib/utilities/paths'

export const revalidate = 3600
const SLUG = 'trattamenti-medicina-estetica-torino'

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPageBySlug(SLUG), getSiteSettings()])
  return buildMetadata({
    title: page?.title ?? 'Trattamenti di medicina estetica a Torino',
    description: page?.intro,
    path: TREATMENTS_INDEX_PATH,
    meta: page?.meta,
    settings,
  })
}

/** Treatment directory: category index (jump links) + treatments grouped by category. */
export default async function TreatmentsIndexPage() {
  const [page, categories, treatments] = await Promise.all([
    getPageBySlug(SLUG),
    getCategories(),
    getTreatments(),
  ])
  const catId = (t: (typeof treatments)[number]) =>
    typeof t.category === 'object' ? t.category?.id : t.category
  const groups = categories
    .map((c) => ({ category: c, items: treatments.filter((t) => catId(t) === c.id) }))
    .filter((g) => g.items.length || g.category.urlPlacement === 'root')

  return (
    <>
      <PageHero
        title={page?.title ?? 'Trattamenti di medicina estetica a Torino'}
        eyebrow={page?.eyebrow ?? 'Trattamenti'}
        intro={page?.intro ? <p>{page.intro}</p> : undefined}
        crumbs={[{ label: 'Trattamenti', href: TREATMENTS_INDEX_PATH }]}
      />

      <Container className="py-14 md:py-20">
        <nav aria-label="Categorie di trattamento" className="border-sand border-b pb-8">
          <p className="eyebrow mb-4">Sfoglia per area</p>
          <ul className="flex flex-wrap gap-2">
            {groups.map(({ category, items }) => (
              <li key={category.id}>
                <a
                  href={`#${category.slug}`}
                  className="border-sand text-graphite hover:border-charcoal hover:text-charcoal inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors"
                >
                  {category.name}
                  {items.length ? <span className="text-stone">{items.length}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {groups.map(({ category, items }) => (
          <section
            key={category.id}
            id={category.slug}
            aria-labelledby={`${category.slug}-title`}
            className="scroll-mt-28 pt-16"
          >
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <h2 id={`${category.slug}-title`} className="text-h2">
                  {category.name}
                </h2>
                <p className="text-graphite mt-3">{category.shortDescription}</p>
              </div>
              <Link
                href={categoryPath(category)}
                className="text-taupe-deep hover:text-charcoal inline-flex shrink-0 items-center gap-2 text-sm font-medium"
              >
                Vai alla sezione <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
            {items.length ? (
              <div className="mt-10">
                <TreatmentGrid treatments={items} />
              </div>
            ) : null}
          </section>
        ))}
      </Container>
      <CtaSection context="treatments_index" />
    </>
  )
}
