/**
 * Single source of truth for public URLs. All URLs keep the trailing slash used
 * by the original WordPress site (docs/AUDIT.md §6).
 */
export const TREATMENTS_INDEX_PATH = '/trattamenti-medicina-estetica-torino/'
export const BLOG_INDEX_PATH = '/blog-di-medicina-estetica/'
export const CONTACT_PATH = '/contatti-medico-estetico-torino/'
export const DOCTOR_PATH = '/medico-estetico-torino/'
export const PRIVACY_PATH = '/privacy-e-policy-ue/'
export const COOKIE_POLICY_PATH = '/cookie-policy-ue/'

type CategoryLike = { slug?: string | null; urlPlacement?: 'nested' | 'root' | null }

export const categoryPath = (category: CategoryLike): string =>
  category.urlPlacement === 'root'
    ? `/${category.slug}/`
    : `${TREATMENTS_INDEX_PATH}${category.slug}/`

export const treatmentPath = (t: { slug?: string | null }): string => `/${t.slug}/`
export const articlePath = (a: { slug?: string | null }): string => `/${a.slug}/`
export const pagePath = (p: { slug?: string | null }): string =>
  p.slug === 'home' ? '/' : `/${p.slug}/`

export const blogPagePath = (n: number): string =>
  n <= 1 ? BLOG_INDEX_PATH : `${BLOG_INDEX_PATH}page/${n}/`

export const getSiteUrl = (): string =>
  (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '')

export const absoluteUrl = (path: string): string =>
  path.startsWith('http') ? path : `${getSiteUrl()}${path.startsWith('/') ? path : `/${path}`}`
