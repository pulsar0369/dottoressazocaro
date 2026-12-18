import 'server-only'

import config from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import type {
  Article,
  DoctorProfile,
  Faq,
  Homepage,
  Page,
  Redirect,
  SiteSetting,
  Treatment,
  TreatmentCategory,
} from '@/payload-types'
import { articlePath, pagePath, treatmentPath, categoryPath } from '@/lib/utilities/paths'

export const getPayloadClient = cache(async () => getPayload({ config }))

/**
 * Draft mode is enabled only through /next/preview, which checks that the
 * visitor is a logged-in CMS user. Public requests always read published
 * content with access control applied.
 */
const readOptions = async () => {
  let isDraft = false
  try {
    isDraft = (await draftMode()).isEnabled
  } catch {
    // Outside a request scope (generateStaticParams, sitemap at build time).
  }
  return isDraft
    ? ({ draft: true, overrideAccess: true } as const)
    : ({ draft: false, overrideAccess: false } as const)
}

const published: Where = { _status: { equals: 'published' } }

/* -------------------------------------------------------------------------- */
/* Globals                                                                     */
/* -------------------------------------------------------------------------- */

export const getSiteSettings = cache(async (): Promise<SiteSetting> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 1 })
})

export const getHomepage = cache(async (): Promise<Homepage> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'homepage', depth: 2, ...(await readOptions()) })
})

export const getDoctorProfile = cache(async (): Promise<DoctorProfile> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'doctor-profile', depth: 1, ...(await readOptions()) })
})

/* -------------------------------------------------------------------------- */
/* Treatments & categories                                                     */
/* -------------------------------------------------------------------------- */

export const getCategories = cache(async (): Promise<TreatmentCategory[]> => {
  const payload = await getPayloadClient()
  const opts = await readOptions()
  const res = await payload.find({
    collection: 'treatment-categories',
    sort: 'order',
    limit: 100,
    depth: 1,
    pagination: false,
    ...opts,
    where: opts.draft ? undefined : published,
  })
  return res.docs
})

export const getCategoryBySlug = cache(
  async (slug: string, placement: 'nested' | 'root'): Promise<TreatmentCategory | null> => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'treatment-categories',
      where: { slug: { equals: slug }, urlPlacement: { equals: placement } },
      limit: 1,
      depth: 1,
      ...(await readOptions()),
    })
    return res.docs[0] ?? null
  },
)

type TreatmentQuery = { categoryId?: number; featured?: boolean; limit?: number }

export const getTreatments = cache(async (q: TreatmentQuery = {}): Promise<Treatment[]> => {
  const payload = await getPayloadClient()
  const opts = await readOptions()
  const and: Where[] = []
  if (!opts.draft) and.push(published)
  if (q.categoryId) and.push({ category: { equals: q.categoryId } })
  if (q.featured) and.push({ featured: { equals: true } })
  const res = await payload.find({
    collection: 'treatments',
    where: and.length ? { and } : undefined,
    sort: 'title',
    limit: q.limit ?? 500,
    pagination: false,
    depth: 1,
    select: {
      title: true,
      slug: true,
      excerpt: true,
      featuredImage: true,
      category: true,
      featured: true,
      updatedAt: true,
    },
    ...opts,
  })
  return res.docs as Treatment[]
})

export const getTreatmentBySlug = cache(async (slug: string): Promise<Treatment | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'treatments',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    ...(await readOptions()),
  })
  return res.docs[0] ?? null
})

/* -------------------------------------------------------------------------- */
/* Articles                                                                    */
/* -------------------------------------------------------------------------- */

export const ARTICLES_PER_PAGE = 9

export const getArticles = cache(async (page = 1, limit = ARTICLES_PER_PAGE) => {
  const payload = await getPayloadClient()
  const opts = await readOptions()
  return payload.find({
    collection: 'articles',
    where: opts.draft ? undefined : published,
    sort: '-publishedAt',
    page,
    limit,
    depth: 1,
    select: {
      title: true,
      slug: true,
      excerpt: true,
      featuredImage: true,
      publishedAt: true,
      updatedAt: true,
    },
    ...opts,
  })
})

export const getArticleBySlug = cache(async (slug: string): Promise<Article | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'articles',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    ...(await readOptions()),
  })
  return res.docs[0] ?? null
})

/** Articles that list a given treatment as related (for treatment pages). */
export const getArticlesForTreatment = cache(async (treatmentId: number): Promise<Article[]> => {
  const payload = await getPayloadClient()
  const opts = await readOptions()
  const res = await payload.find({
    collection: 'articles',
    where: {
      and: [...(opts.draft ? [] : [published]), { relatedTreatments: { contains: treatmentId } }],
    },
    sort: '-publishedAt',
    limit: 3,
    depth: 1,
    ...opts,
  })
  return res.docs
})

/* -------------------------------------------------------------------------- */
/* Pages, FAQs, redirects                                                      */
/* -------------------------------------------------------------------------- */

export const getPageBySlug = cache(async (slug: string): Promise<Page | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    ...(await readOptions()),
  })
  return res.docs[0] ?? null
})

export const getFaqs = cache(async (topic: Faq['topic']): Promise<Faq[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'faqs',
    where: { topic: { equals: topic } },
    sort: 'order',
    limit: 50,
    depth: 0,
  })
  return res.docs
})

export const findRedirect = cache(
  async (path: string): Promise<{ to: string; permanent: boolean } | null> => {
    const payload = await getPayloadClient()
    const candidates = Array.from(
      new Set([path, path.replace(/\/$/, ''), `${path.replace(/\/$/, '')}/`]),
    )
    const res = await payload.find({
      collection: 'redirects',
      where: { from: { in: candidates } },
      limit: 1,
      depth: 1,
    })
    const r: Redirect | undefined = res.docs[0]
    if (!r) return null
    let to: string | null = null
    if (r.to?.type === 'custom' && r.to.url) to = r.to.url
    if (r.to?.type === 'reference' && r.to.reference && typeof r.to.reference.value === 'object') {
      const { relationTo, value } = r.to.reference
      to =
        relationTo === 'articles'
          ? articlePath(value as Article)
          : relationTo === 'pages'
            ? pagePath(value as Page)
            : treatmentPath(value as Treatment)
    }
    return to ? { to, permanent: r.type === '301' } : null
  },
)

/* -------------------------------------------------------------------------- */
/* Root slug resolution                                                        */
/* -------------------------------------------------------------------------- */

export type RootDocument =
  | { kind: 'page'; doc: Page }
  | { kind: 'category'; doc: TreatmentCategory }
  | { kind: 'treatment'; doc: Treatment }
  | { kind: 'article'; doc: Article }

/** Resolves `/{slug}/` in the same order the URL uniqueness hook protects. */
export const resolveRootSlug = cache(async (slug: string): Promise<RootDocument | null> => {
  const page = await getPageBySlug(slug)
  if (page && (page.template === 'standard' || page.template === 'legal'))
    return { kind: 'page', doc: page }
  const category = await getCategoryBySlug(slug, 'root')
  if (category) return { kind: 'category', doc: category }
  const treatment = await getTreatmentBySlug(slug)
  if (treatment) return { kind: 'treatment', doc: treatment }
  const article = await getArticleBySlug(slug)
  if (article) return { kind: 'article', doc: article }
  return null
})

/** Every published root-level path, for static generation and the sitemap. */
export const getAllPublicPaths = async () => {
  const payload = await getPayloadClient()
  const common = { where: published, pagination: false as const, depth: 0, overrideAccess: false }
  const [pages, categories, treatments, articles] = await Promise.all([
    payload.find({
      collection: 'pages',
      ...common,
      select: { slug: true, template: true, updatedAt: true, meta: true },
    }),
    payload.find({
      collection: 'treatment-categories',
      ...common,
      select: { slug: true, urlPlacement: true, updatedAt: true },
    }),
    payload.find({
      collection: 'treatments',
      ...common,
      select: { slug: true, updatedAt: true, meta: true },
    }),
    payload.find({
      collection: 'articles',
      ...common,
      select: { slug: true, updatedAt: true, meta: true },
    }),
  ])
  return {
    pages: pages.docs as Page[],
    categories: categories.docs as TreatmentCategory[],
    treatments: treatments.docs as Treatment[],
    articles: articles.docs as Article[],
    categoryPath,
  }
}
