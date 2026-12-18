import type { MetadataRoute } from 'next'
import { getAllPublicPaths } from '@/lib/data'
import {
  absoluteUrl,
  articlePath,
  BLOG_INDEX_PATH,
  categoryPath,
  CONTACT_PATH,
  DOCTOR_PATH,
  pagePath,
  TREATMENTS_INDEX_PATH,
  treatmentPath,
} from '@/lib/utilities/paths'

export const revalidate = 3600

/** Published, indexable URLs only. Drafts and noindex documents are excluded. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { pages, categories, treatments, articles } = await getAllPublicPaths()
  const indexable = <T extends { meta?: { noIndex?: boolean | null } | null }>(d: T) =>
    !d.meta?.noIndex
  const now = new Date()

  return [
    { url: absoluteUrl('/'), lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl(DOCTOR_PATH), changeFrequency: 'monthly', priority: 0.8 },
    { url: absoluteUrl(TREATMENTS_INDEX_PATH), changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl(CONTACT_PATH), changeFrequency: 'yearly', priority: 0.7 },
    { url: absoluteUrl(BLOG_INDEX_PATH), changeFrequency: 'weekly', priority: 0.6 },
    ...categories.map((c) => ({
      url: absoluteUrl(categoryPath(c)),
      lastModified: c.updatedAt,
      priority: 0.8,
    })),
    ...treatments.filter(indexable).map((t) => ({
      url: absoluteUrl(treatmentPath(t)),
      lastModified: t.updatedAt,
      priority: 0.8,
    })),
    ...articles
      .filter(indexable)
      .map((a) => ({ url: absoluteUrl(articlePath(a)), lastModified: a.updatedAt, priority: 0.5 })),
    ...pages
      .filter((p) => (p.template === 'standard' || p.template === 'legal') && indexable(p))
      .map((p) => ({ url: absoluteUrl(pagePath(p)), lastModified: p.updatedAt, priority: 0.2 })),
  ]
}
