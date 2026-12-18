import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { ArticleTemplate } from '@/components/templates/ArticleTemplate'
import { CategoryTemplate } from '@/components/templates/CategoryTemplate'
import { StandardPageTemplate } from '@/components/templates/StandardPageTemplate'
import { TreatmentTemplate } from '@/components/templates/TreatmentTemplate'
import { findRedirect, getAllPublicPaths, getSiteSettings, resolveRootSlug } from '@/lib/data'
import { buildMetadata } from '@/lib/seo/metadata'
import { articlePath, categoryPath, pagePath, treatmentPath } from '@/lib/utilities/paths'

export const revalidate = 3600
export const dynamicParams = true

type Props = { params: Promise<{ path: string[] }> }

/** Pre-renders every published root-level URL (treatments, articles, pages, root categories). */
export async function generateStaticParams() {
  try {
    const { pages, categories, treatments, articles } = await getAllPublicPaths()
    return [
      ...pages.filter((p) => p.template === 'standard' || p.template === 'legal'),
      ...categories.filter((c) => c.urlPlacement === 'root'),
      ...treatments,
      ...articles,
    ].map((d) => ({ path: [d.slug as string] }))
  } catch {
    return [] // Database not reachable at build time: pages render on first request.
  }
}

const resolve = async (segments: string[]) =>
  segments.length === 1 ? resolveRootSlug(segments[0]) : null

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path } = await params
  const [found, settings] = await Promise.all([resolve(path), getSiteSettings()])
  if (!found) return { title: 'Pagina non trovata', robots: { index: false } }

  switch (found.kind) {
    case 'treatment':
      return buildMetadata({
        title: found.doc.title,
        description: found.doc.excerpt,
        path: treatmentPath(found.doc),
        meta: found.doc.meta,
        fallbackImage: found.doc.featuredImage,
        canonical: found.doc.canonicalUrl,
        settings,
      })
    case 'article':
      return buildMetadata({
        title: found.doc.title,
        description: found.doc.excerpt,
        path: articlePath(found.doc),
        meta: found.doc.meta,
        fallbackImage: found.doc.featuredImage,
        type: 'article',
        publishedTime: found.doc.publishedAt,
        modifiedTime: found.doc.updatedAt,
        settings,
      })
    case 'category':
      return buildMetadata({
        title: found.doc.name,
        description: found.doc.shortDescription,
        path: categoryPath(found.doc),
        meta: found.doc.meta,
        fallbackImage: found.doc.image,
        settings,
      })
    case 'page':
      return buildMetadata({
        title: found.doc.title,
        description: found.doc.intro,
        path: pagePath(found.doc),
        meta: found.doc.meta,
        settings,
      })
  }
}

export default async function RootSlugPage({ params }: Props) {
  const { path } = await params
  const found = await resolve(path)

  if (!found) {
    const target = await findRedirect(`/${path.join('/')}/`)
    if (target) (target.permanent ? permanentRedirect : redirect)(target.to)
    notFound()
  }

  switch (found.kind) {
    case 'treatment':
      return <TreatmentTemplate treatment={found.doc} />
    case 'article':
      return <ArticleTemplate article={found.doc} />
    case 'category':
      return <CategoryTemplate category={found.doc} />
    case 'page':
      return <StandardPageTemplate page={found.doc} />
  }
}
