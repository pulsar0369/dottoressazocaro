import type { CollectionBeforeValidateHook, CollectionSlug, Where } from 'payload'
import { ValidationError } from 'payload'

/** Paths owned by dedicated routes or by the CMS itself. */
export const RESERVED_ROOT_SLUGS = [
  'admin',
  'api',
  'next',
  'feed',
  'cron',
  'medico-estetico-torino',
  'sitemap-xml',
  'robots-txt',
  '_next',
]

const ROOT_COLLECTIONS: CollectionSlug[] = [
  'pages',
  'treatments',
  'articles',
  'treatment-categories',
]

/**
 * Treatments, articles, pages and root-level categories all live at `/{slug}/`,
 * so a slug must be unique across all of them (WordPress allowed duplicates,
 * which hid two posts: see docs/AUDIT.md §2).
 */
export const uniqueRootSlug: CollectionBeforeValidateHook = async ({
  data,
  originalDoc,
  collection,
  req,
}) => {
  const slug = data?.slug ?? originalDoc?.slug
  if (!slug || typeof slug !== 'string') return data

  // Nested categories live under /trattamenti-medicina-estetica-torino/, no clash possible.
  if (collection.slug === 'treatment-categories') {
    const placement = data?.urlPlacement ?? originalDoc?.urlPlacement
    if (placement !== 'root') return data
  }

  const fail = (message: string) => {
    throw new ValidationError({ collection: collection.slug, errors: [{ path: 'slug', message }] })
  }

  if (RESERVED_ROOT_SLUGS.includes(slug)) fail(`Lo slug "${slug}" è riservato dal sito.`)

  for (const other of ROOT_COLLECTIONS) {
    const where: Where = { slug: { equals: slug } }
    if (other === collection.slug && originalDoc?.id) where.id = { not_equals: originalDoc.id }
    if (other === 'treatment-categories') where.urlPlacement = { equals: 'root' }
    const found = await req.payload.find({
      collection: other,
      where,
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
      req,
      pagination: false,
    })
    if (found.docs.length) fail(`Lo slug "${slug}" è già usato da un altro contenuto (${other}).`)
  }
  return data
}
