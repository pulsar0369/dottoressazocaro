import { getArticles, getSiteSettings } from '@/lib/data'
import { absoluteUrl, articlePath, BLOG_INDEX_PATH } from '@/lib/utilities/paths'

export const revalidate = 3600

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** RSS feed of published articles (replaces WordPress /feed/, which redirects here). */
export async function GET() {
  const [settings, { docs }] = await Promise.all([getSiteSettings(), getArticles(1, 30)])
  const items = docs
    .map(
      (a) => `    <item>
      <title>${esc(a.title)}</title>
      <link>${absoluteUrl(articlePath(a))}</link>
      <guid isPermaLink="true">${absoluteUrl(articlePath(a))}</guid>
      <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
      <description>${esc(a.excerpt ?? '')}</description>
    </item>`,
    )
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`Blog – ${settings.practiceName}`)}</title>
    <link>${absoluteUrl(BLOG_INDEX_PATH)}</link>
    <atom:link href="${absoluteUrl('/feed.xml')}" rel="self" type="application/rss+xml" />
    <description>Articoli e approfondimenti di medicina estetica</description>
    <language>it-IT</language>
${items}
  </channel>
</rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
