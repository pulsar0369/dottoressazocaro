import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

/**
 * The site is small (~100 URLs), so any published change revalidates the whole
 * frontend cache. Simple, predictable, and fast enough on Vercel.
 * Skipped outside a Next.js request (seed/import scripts) or when the caller sets
 * `context.disableRevalidate`.
 */
const revalidateSite = async (
  reason: string,
  context: Record<string, unknown>,
  log: (m: string) => void,
) => {
  if (context?.disableRevalidate) return
  try {
    const { revalidatePath } = await import('next/cache')
    // Route groups must be included when passing a type (Next 16).
    revalidatePath('/(frontend)', 'layout')
    log(`Revalidated site after ${reason}`)
  } catch {
    // Not running inside Next.js (e.g. CLI script): nothing to revalidate.
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  collection,
  req,
}) => {
  const isPublishedNow = doc?._status === undefined || doc?._status === 'published'
  const wasPublished = previousDoc?._status === 'published'
  if (isPublishedNow || wasPublished) {
    await revalidateSite(`${collection.slug} change`, req.context, (m) =>
      req.payload.logger.info(m),
    )
  }
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({
  doc,
  collection,
  req,
}) => {
  await revalidateSite(`${collection.slug} delete`, req.context, (m) => req.payload.logger.info(m))
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = async ({ doc, global, req }) => {
  if (doc?._status === undefined || doc?._status === 'published') {
    await revalidateSite(`${global.slug} change`, req.context, (m) => req.payload.logger.info(m))
  }
  return doc
}
