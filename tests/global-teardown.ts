import 'dotenv/config'
import pg from 'pg'

/**
 * Removes the enquiries created by the contact-form tests (all use the reserved
 * `.test` domain). Only runs against a local database, never a remote one.
 */
export default async function globalTeardown() {
  const url = process.env.DATABASE_URL
  if (!url || !/@(localhost|127\.0\.0\.1)[:/]/.test(url)) return
  const client = new pg.Client({ connectionString: url })
  try {
    await client.connect()
    await client.query(`DELETE FROM enquiries WHERE email LIKE '%@example.test'`)
  } catch {
    // Table may not exist yet; nothing to clean.
  } finally {
    await client.end().catch(() => {})
  }
}
