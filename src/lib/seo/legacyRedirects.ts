/**
 * Permanent redirects for legacy WordPress URLs (docs/AUDIT.md §5).
 * Every other URL of the old site is preserved unchanged.
 * Additional redirects can be managed by the owner in the CMS (Impostazioni → Redirect).
 */
import type { Redirect } from 'next/dist/lib/load-custom-routes'

export const legacyRedirects: Redirect[] = [
  {
    source: '/richiesta-inviata-con-successo/',
    destination: '/contatti-medico-estetico-torino/',
    statusCode: 301,
  },
  { source: '/home-2/', destination: '/', statusCode: 301 },
  {
    source: '/services/carbossiterapia/',
    destination: '/trattamenti-medicina-estetica-torino/carbossiterapia/',
    statusCode: 301,
  },
  {
    source: '/services/trattamenti-iniettabili/',
    destination: '/trattamenti-medicina-estetica-torino/trattamenti-iniettabili/',
    statusCode: 301,
  },
  {
    source: '/services/:slug*',
    destination: '/trattamenti-medicina-estetica-torino/',
    statusCode: 301,
  },
  { source: '/category/:slug*', destination: '/blog-di-medicina-estetica/', statusCode: 301 },
  { source: '/author/:slug*', destination: '/medico-estetico-torino/', statusCode: 301 },
  {
    source: '/blog-di-medicina-estetica/page/1/',
    destination: '/blog-di-medicina-estetica/',
    statusCode: 301,
  },
  // Old Rank Math / WordPress sitemaps, so Search Console does not report 404s.
  { source: '/sitemap_index.xml', destination: '/sitemap.xml', statusCode: 301 },
  { source: '/post-sitemap.xml', destination: '/sitemap.xml', statusCode: 301 },
  { source: '/page-sitemap.xml', destination: '/sitemap.xml', statusCode: 301 },
  { source: '/wp-sitemap.xml', destination: '/sitemap.xml', statusCode: 301 },
  { source: '/feed/', destination: '/feed.xml', statusCode: 301 },
]
