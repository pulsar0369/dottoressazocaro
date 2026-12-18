import type { MetadataRoute } from 'next'
import { isIndexingAllowed } from '@/lib/seo/indexing'
import { absoluteUrl, getSiteUrl } from '@/lib/utilities/paths'

/** Crawling is allowed only on the approved live deployment (see lib/seo/indexing). */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexingAllowed()) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin/', '/api/', '/next/', '/cron/'] }],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: getSiteUrl(),
  }
}
