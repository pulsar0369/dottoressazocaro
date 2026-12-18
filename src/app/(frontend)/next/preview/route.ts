import config from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import { hasRole } from '@/access'

/**
 * Enables Draft Mode for logged-in CMS staff only (checked from the Payload
 * session cookie), then redirects to the requested internal path.
 */
export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const path = url.searchParams.get('path') || '/'
  if (!path.startsWith('/') || path.startsWith('//'))
    return new Response('Percorso non valido', { status: 400 })

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!hasRole(user, 'admin', 'editor')) {
    return new Response('Accesso riservato: effettua il login nel pannello.', { status: 403 })
  }
  ;(await draftMode()).enable()
  redirect(path)
}
