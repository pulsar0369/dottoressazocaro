import type { Metadata } from 'next'
import type { Media, SiteSetting } from '@/payload-types'
import { absoluteUrl } from '@/lib/utilities/paths'
import { isIndexingAllowed } from './indexing'

type SeoMeta =
  | {
      title?: string | null
      description?: string | null
      image?: number | Media | null
      noIndex?: boolean | null
    }
  | null
  | undefined

type Args = {
  /** Visible title of the page, used when no SEO title is set. */
  title: string
  description?: string | null
  path: string
  meta?: SeoMeta
  fallbackImage?: number | Media | null
  settings: Pick<
    SiteSetting,
    'titleSuffix' | 'defaultDescription' | 'defaultOgImage' | 'practiceName'
  >
  type?: 'website' | 'article'
  publishedTime?: string | null
  modifiedTime?: string | null
  canonical?: string | null
  noIndex?: boolean
}

const imageOf = (m?: number | Media | null) =>
  m && typeof m === 'object' && m.url
    ? [
        {
          url: absoluteUrl(m.sizes?.hero?.url || m.url),
          width: m.sizes?.hero?.width || m.width || undefined,
          height: m.sizes?.hero?.height || m.height || undefined,
          alt: m.alt,
        },
      ]
    : undefined

/**
 * Builds unique, complete metadata for every page: title, description,
 * canonical, Open Graph, Twitter and robots.
 */
export function buildMetadata(a: Args): Metadata {
  const suffix = a.settings.titleSuffix || 'Dott.ssa Gaia Zocaro'
  const title =
    a.meta?.title?.trim() || (a.title.includes(suffix) ? a.title : `${a.title} | ${suffix}`)
  const description = (a.meta?.description || a.description || a.settings.defaultDescription || '')
    .trim()
    .slice(0, 300)
  const url = absoluteUrl(a.canonical || a.path)
  const images =
    imageOf(a.meta?.image) ?? imageOf(a.fallbackImage) ?? imageOf(a.settings.defaultOgImage)
  const noIndex = a.noIndex || Boolean(a.meta?.noIndex) || !isIndexingAllowed()

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: noIndex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
          'max-video-preview': -1,
        },
    openGraph: {
      type: a.type ?? 'website',
      locale: 'it_IT',
      siteName: a.settings.practiceName,
      title,
      description,
      url,
      images,
      ...(a.type === 'article'
        ? { publishedTime: a.publishedTime ?? undefined, modifiedTime: a.modifiedTime ?? undefined }
        : {}),
    },
    twitter: { card: images ? 'summary_large_image' : 'summary', title, description },
  }
}
