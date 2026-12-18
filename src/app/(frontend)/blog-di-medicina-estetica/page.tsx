import type { Metadata } from 'next'
import { BLOG_SLUG, BlogIndex } from '@/components/articles/BlogIndex'
import { getPageBySlug, getSiteSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo/metadata'
import { BLOG_INDEX_PATH } from '@/lib/utilities/paths'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPageBySlug(BLOG_SLUG), getSiteSettings()])
  return buildMetadata({
    title: page?.title ?? 'Blog di medicina estetica',
    description: page?.intro,
    path: BLOG_INDEX_PATH,
    meta: page?.meta,
    settings,
  })
}

export default function BlogPage() {
  return <BlogIndex pageNumber={1} />
}
