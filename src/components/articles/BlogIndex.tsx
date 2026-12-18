import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleCard } from '@/components/articles/ArticleCard'
import { PageHero } from '@/components/shared/PageHero'
import { Container } from '@/components/ui/Container'
import { getArticles, getPageBySlug } from '@/lib/data'
import { BLOG_INDEX_PATH, blogPagePath } from '@/lib/utilities/paths'
import { cn } from '@/lib/utilities/cn'

export const BLOG_SLUG = 'blog-di-medicina-estetica'

/** Paginated article list. Page URLs match WordPress: /blog-di-medicina-estetica/page/N/. */
export async function BlogIndex({ pageNumber }: { pageNumber: number }) {
  const [page, result] = await Promise.all([getPageBySlug(BLOG_SLUG), getArticles(pageNumber)])
  if (pageNumber > 1 && pageNumber > result.totalPages) notFound()
  const title = page?.title ?? 'Blog di medicina estetica'

  return (
    <>
      <PageHero
        title={pageNumber > 1 ? `${title} · Pagina ${pageNumber}` : title}
        eyebrow={page?.eyebrow ?? 'Approfondimenti'}
        intro={page?.intro && pageNumber === 1 ? <p>{page.intro}</p> : undefined}
        crumbs={[
          { label: 'Blog', href: BLOG_INDEX_PATH },
          ...(pageNumber > 1
            ? [{ label: `Pagina ${pageNumber}`, href: blogPagePath(pageNumber) }]
            : []),
        ]}
      />
      <Container className="py-14 md:py-20">
        {result.docs.length ? (
          <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {result.docs.map((a, i) => (
              <li
                key={a.id}
                className={cn(i === 0 && pageNumber === 1 && 'sm:col-span-2 lg:col-span-2')}
              >
                <ArticleCard article={a} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-graphite">Nuovi articoli in arrivo.</p>
        )}

        {result.totalPages > 1 ? (
          <nav
            aria-label="Paginazione"
            className="border-sand mt-16 flex items-center justify-center gap-2 border-t pt-10"
          >
            {result.hasPrevPage ? (
              <Link
                href={blogPagePath(pageNumber - 1)}
                rel="prev"
                className="text-graphite hover:text-charcoal px-4 py-2 text-sm"
              >
                ← Precedenti
              </Link>
            ) : null}
            <ol className="flex gap-1">
              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((n) => (
                <li key={n}>
                  <Link
                    href={blogPagePath(n)}
                    aria-current={n === pageNumber ? 'page' : undefined}
                    className={cn(
                      'inline-flex size-10 items-center justify-center rounded-full text-sm',
                      n === pageNumber ? 'bg-espresso text-ivory' : 'text-graphite hover:bg-cream',
                    )}
                  >
                    <span className="sr-only">Pagina </span>
                    {n}
                  </Link>
                </li>
              ))}
            </ol>
            {result.hasNextPage ? (
              <Link
                href={blogPagePath(pageNumber + 1)}
                rel="next"
                className="text-graphite hover:text-charcoal px-4 py-2 text-sm"
              >
                Successivi →
              </Link>
            ) : null}
          </nav>
        ) : null}
      </Container>
    </>
  )
}
