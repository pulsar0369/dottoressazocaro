import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

export async function POST(request: Request): Promise<Response> {
  ;(await draftMode()).disable()
  const referer = request.headers.get('referer')
  const path = referer ? new URL(referer).pathname : '/'
  redirect(path.startsWith('/') ? path : '/')
}
