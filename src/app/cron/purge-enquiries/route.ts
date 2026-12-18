import { timingSafeEqual } from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'

export const dynamic = 'force-dynamic'

const authorized = (request: Request): boolean => {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const given = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

/**
 * Daily data-minimisation job (scheduled in vercel.json). Deletes enquiries older
 * than Site Settings → Richieste → "Conservazione richieste (giorni)".
 * Vercel Cron sends `Authorization: Bearer $CRON_SECRET`; without that secret
 * configured the endpoint refuses every request.
 */
export async function GET(request: Request): Promise<Response> {
  if (!authorized(request)) return new Response('Unauthorized', { status: 401 })

  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({
    slug: 'site-settings',
    overrideAccess: true,
    depth: 0,
  })
  const days = Number(settings.enquiryRetentionDays)
  if (!Number.isFinite(days) || days < 30) {
    return Response.json({ deleted: 0, skipped: 'retention not configured (minimum 30 days)' })
  }

  const cutoff = new Date(Date.now() - days * 86_400_000).toISOString()
  const result = await payload.delete({
    collection: 'enquiries',
    where: { createdAt: { less_than: cutoff } },
    overrideAccess: true,
  })
  const deleted = result.docs.length
  payload.logger.info({ msg: 'Enquiry retention purge', deleted, retentionDays: days })
  return Response.json({ deleted, retentionDays: days })
}
