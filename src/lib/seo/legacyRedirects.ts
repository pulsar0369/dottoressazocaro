/**
 * Permanent redirects for legacy WordPress URLs (docs/AUDIT.md §5).
 * Every other URL of the old site is preserved unchanged.
 * Additional redirects can be managed by the owner in the CMS (Impostazioni → Redirect).
 */
export const legacyRedirects = [
  { source: '/richiesta-inviata-con-successo/', destination: '/contatti-medico-estetico-torino/', permanent: true },
  { source: '/home-2/', destination: '/', permanent: true },
  {
    source: '/services/carbossiterapia/',
    destination: '/trattamenti-medicina-estetica-torino/carbossiterapia/',
    permanent: true,
  },
  {
    source: '/services/trattamenti-iniettabili/',
    destination: '/trattamenti-medicina-estetica-torino/trattamenti-iniettabili/',
    permanent: true,
  },
  { source: '/services/:slug*', destination: '/trattamenti-medicina-estetica-torino/', permanent: true },
  { source: '/category/:slug*', destination: '/blog-di-medicina-estetica/', permanent: true },
  { source: '/author/:slug*', destination: '/medico-estetico-torino/', permanent: true },
  { source: '/blog-di-medicina-estetica/page/1/', destination: '/blog-di-medicina-estetica/', permanent: true },
  // Old Rank Math / WordPress sitemaps, so Search Console does not report 404s.
  { source: '/sitemap_index.xml', destination: '/sitemap.xml', permanent: true },
  { source: '/post-sitemap.xml', destination: '/sitemap.xml', permanent: true },
  { source: '/page-sitemap.xml', destination: '/sitemap.xml', permanent: true },
  { source: '/wp-sitemap.xml', destination: '/sitemap.xml', permanent: true },
  { source: '/feed/', destination: '/feed.xml', permanent: true },
]
