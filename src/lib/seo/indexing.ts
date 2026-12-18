/**
 * Search-engine indexing is opt-in. It is allowed only when ALLOW_INDEXING is
 * "true" AND the build is not a Vercel preview/development deployment.
 * Every other environment (local, preview, staging, a production deployment
 * before go-live) sends `Disallow: /` and `noindex`, so a test site can never
 * compete with the live one in search results.
 */
export const isIndexingAllowed = (): boolean =>
  process.env.ALLOW_INDEXING === 'true' &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')
