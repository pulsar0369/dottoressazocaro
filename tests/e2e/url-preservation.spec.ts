import { expect, test } from '@playwright/test'
import { readInventory } from './helpers'

/**
 * Every URL of the WordPress site (docs/url-inventory.csv) must still answer:
 * 200 for preserved URLs, a permanent redirect to the documented target otherwise.
 */
const rows = readInventory().filter((r) => !r.path.includes('..')) // skip pattern rows

test.describe('legacy URL preservation', () => {
  for (const row of rows) {
    test(`${row.path} → ${row.action}`, async ({ request }) => {
      const res = await request.get(row.path, { maxRedirects: 0 })
      const redirect = row.action.match(/^30[18] -> (\S+)/)
      if (redirect) {
        expect([301, 308]).toContain(res.status())
        expect(new URL(res.headers()['location'], 'http://x').pathname).toBe(redirect[1])
      } else {
        expect(res.status(), row.path).toBe(200)
      }
    })
  }

  test('missing trailing slash is permanently redirected', async ({ request }) => {
    const res = await request.get('/filler-labbra', { maxRedirects: 0 })
    expect(res.status()).toBe(308)
    expect(res.headers()['location']).toMatch(/\/filler-labbra\/$/)
  })

  test('legacy pagination beyond the last page goes to the blog index', async ({ request }) => {
    const res = await request.get('/blog-di-medicina-estetica/page/7/', { maxRedirects: 0 })
    expect([301, 308]).toContain(res.status())
    expect(res.headers()['location']).toMatch(/\/blog-di-medicina-estetica\/$/)
  })

  test('unknown URL returns a real 404', async ({ request }) => {
    const res = await request.get('/questa-pagina-non-esiste/')
    expect(res.status()).toBe(404)
  })
})
