import { expect, test } from '@playwright/test'

test.describe('security', () => {
  test('security headers are present', async ({ request }) => {
    const res = await request.get('/')
    const h = res.headers()
    expect(h['content-security-policy']).toContain("frame-ancestors 'self'")
    expect(h['x-content-type-options']).toBe('nosniff')
    expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin')
    expect(h['x-frame-options']).toBe('SAMEORIGIN')
    expect(h['permissions-policy']).toContain('camera=()')
    expect(h['x-powered-by']).toBeUndefined()
  })

  test('admin is not indexable', async ({ request }) => {
    const res = await request.get('/admin/')
    expect(res.headers()['x-robots-tag']).toContain('noindex')
  })

  for (const collection of ['enquiries', 'users']) {
    test(`anonymous users cannot read ${collection}`, async ({ request }) => {
      const res = await request.get(`/api/${collection}/`)
      expect([401, 403]).toContain(res.status())
    })
  }

  test('anonymous users cannot create enquiries through the REST API', async ({ request }) => {
    const res = await request.post('/api/enquiries/', {
      data: {
        name: 'x',
        email: 'x@example.test',
        message: 'xxxxxxxxxxxx',
        privacyAcceptedAt: new Date().toISOString(),
      },
    })
    expect([401, 403]).toContain(res.status())
  })

  test('anonymous users cannot read draft content', async ({ request }) => {
    const res = await request.get(
      '/api/treatments/?draft=true&where[_status][equals]=draft&limit=1',
    )
    const body = await res.json()
    expect(body.docs ?? []).toHaveLength(0)
  })

  test('site settings do not expose the enquiry notification email', async ({ request }) => {
    const res = await request.get('/api/globals/site-settings/')
    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(body.enquiryNotificationEmail).toBeUndefined()
  })

  test('preview route requires an authenticated editor', async ({ request }) => {
    const res = await request.get('/next/preview/?path=/filler-labbra/', { maxRedirects: 0 })
    expect([401, 403]).toContain(res.status())
  })

  test('retention cron refuses requests without the secret', async ({ request }) => {
    expect((await request.get('/cron/purge-enquiries/')).status()).toBe(401)
    const wrong = await request.get('/cron/purge-enquiries/', {
      headers: { authorization: 'Bearer wrong' },
    })
    expect(wrong.status()).toBe(401)
  })

  test('GraphQL endpoints are disabled', async ({ request }) => {
    expect((await request.get('/api/graphql-playground/')).status()).toBe(404)
    expect(
      (await request.post('/api/graphql/', { data: { query: '{__typename}' } })).status(),
    ).toBe(404)
  })
})
