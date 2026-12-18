import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { BLOG_SLUG, BlogIndex } from '@/components/articles/BlogIndex'
import { ARTICLES_PER_PAGE, getArticles, getPageBySlug, getSiteSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo/metadata'
import { BLOG_INDEX_PATH, blogPagePath } from '@/lib/utilities/paths'

export const revalidate = 3600

type Props = { params: Promise<{ n: string }> }

const parse = (n: string) => (/^\d+$/.test(n) ? Number(n) : NaN)

export async function generateStaticParams() {
  try {
    const { totalPages } = await getArticles(1, ARTICLES_PER_PAGE)
    return Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => ({ n: String(i + 2) }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = parse((await params).n)
  const [page, settings] = await Promise.all([getPageBySlug(BLOG_SLUG), getSiteSettings()])
  const title = `${page?.title ?? 'Blog di medicina estetica'} – Pagina ${n}`
  return buildMetadata({
    title,
    description: page?.intro,
    path: blogPagePath(n),
    settings,
    meta: { description: page?.meta?.description },
  })
}

export default async function BlogPaginatedPage({ params }: Props) {
  const n = parse((await params).n)
  if (!Number.isInteger(n) || n < 2) notFound()
  // Legacy WordPress pagination went up to /page/7/: pages that no longer exist
  // send visitors (and link equity) to the blog index instead of a 404.
  const { totalPages } = await getArticles(1, ARTICLES_PER_PAGE)
  if (n > Math.max(1, totalPages)) permanentRedirect(BLOG_INDEX_PATH)
  return <BlogIndex pageNumber={n} />
}
