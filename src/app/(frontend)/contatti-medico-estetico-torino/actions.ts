'use server'

import { createHash } from 'node:crypto'
import { headers } from 'next/headers'
import { getPayloadClient, getSiteSettings } from '@/lib/data'
import {
  contactSchema,
  MIN_FILL_MS,
  RATE_LIMIT,
  type ContactField,
  type ContactState,
} from '@/lib/validation/contact'

const fieldNames: ContactField[] = ['name', 'email', 'phone', 'topic', 'message', 'privacy']

const clientHash = (ip: string) =>
  createHash('sha256')
    .update(`${process.env.PAYLOAD_SECRET ?? ''}:${ip}`)
    .digest('hex')
    .slice(0, 32)

/**
 * Contact form handler. Order: honeypot → validation → timing → rate limit →
 * store (admin-only collection) → optional email notification.
 * Health data must not be sent through this form (warned in the UI).
 */
export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values = Object.fromEntries(
    fieldNames.map((f) => [f, String(formData.get(f) ?? '')]),
  ) as Record<ContactField, string>

  // 1. Honeypot: real visitors never see or fill this field. Pretend success.
  if (String(formData.get('website') ?? '').trim() !== '') return { status: 'success' }

  // 2. Validation (authoritative, server-side). Runs before the timing check so a
  //    person who submits an incomplete form quickly sees real errors.
  const parsed = contactSchema.safeParse(values)
  if (!parsed.success) {
    const fieldErrors: Partial<Record<ContactField, string>> = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as ContactField
      if (!fieldErrors[key]) fieldErrors[key] = issue.message
    }
    return { status: 'error', message: 'Controlla i campi evidenziati.', fieldErrors, values }
  }

  // 3. Timing: complete forms submitted faster than a human could type them are
  //    treated as bots and dropped silently.
  const startedAt = Number(formData.get('startedAt'))
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS)
    return { status: 'success' }

  const h = await headers()
  const ip =
    (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown'
  const hash = clientHash(ip)
  const payload = await getPayloadClient()

  // 4. Rate limiting, stored in the database so it holds across serverless instances.
  const since = new Date(Date.now() - RATE_LIMIT.windowMinutes * 60_000).toISOString()
  const recent = await payload.count({
    collection: 'enquiries',
    where: { and: [{ clientHash: { equals: hash } }, { createdAt: { greater_than: since } }] },
    overrideAccess: true,
  })
  if (recent.totalDocs >= RATE_LIMIT.max) {
    return {
      status: 'error',
      message: 'Hai già inviato diverse richieste. Riprova più tardi oppure chiamaci direttamente.',
      values,
    }
  }

  const d = parsed.data
  const referer = h.get('referer')
  try {
    const enquiry = await payload.create({
      collection: 'enquiries',
      overrideAccess: true,
      data: {
        name: d.name,
        email: d.email,
        phone: d.phone || undefined,
        treatmentInterest: d.topic || undefined,
        message: d.message,
        privacyAcceptedAt: new Date().toISOString(),
        sourcePath: referer ? new URL(referer).pathname.slice(0, 200) : undefined,
        clientHash: hash,
        status: 'new',
      },
    })

    // 5. Optional notification. Only sent when an email provider is configured,
    //    so personal data is never written to server logs by the console fallback.
    const settings = await getSiteSettings()
    const to = settings.enquiryNotificationEmail
    if (process.env.RESEND_API_KEY && to) {
      try {
        await payload.sendEmail({
          to,
          replyTo: d.email,
          subject: `Nuova richiesta dal sito${d.topic ? `: ${d.topic}` : ''}`,
          text: [
            `Nome: ${d.name}`,
            `Email: ${d.email}`,
            d.phone ? `Telefono: ${d.phone}` : null,
            d.topic ? `Argomento: ${d.topic}` : null,
            '',
            d.message,
            '',
            'Gestisci la richiesta nel pannello: /admin/collections/enquiries',
          ]
            .filter((l) => l !== null)
            .join('\n'),
        })
        await payload.update({
          collection: 'enquiries',
          id: enquiry.id,
          data: { notificationSent: true },
          overrideAccess: true,
        })
      } catch (e) {
        payload.logger.error({
          msg: 'Enquiry notification failed',
          enquiryId: enquiry.id,
          err: (e as Error).message,
        })
      }
    } else {
      payload.logger.info({
        msg: 'Enquiry stored; email notification not configured',
        enquiryId: enquiry.id,
      })
    }
    return { status: 'success' }
  } catch (e) {
    payload.logger.error({ msg: 'Enquiry could not be stored', err: (e as Error).message })
    return {
      status: 'error',
      message:
        'Si è verificato un problema tecnico. Riprova tra qualche minuto oppure contattaci per telefono.',
      values,
    }
  }
}
