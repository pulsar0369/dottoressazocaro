import { expect, test } from '@playwright/test'
import { KEY_PAGES } from './helpers'

test.describe('SEO essentials per template', () => {
  for (const [name, path] of Object.entries(KEY_PAGES)) {
    test(`${name}: title, description, canonical, single H1, lang`, async ({ page }) => {
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('lang', 'it')
      const title = await page.title()
      expect(title.length).toBeGreaterThan(10)
      expect(title.length).toBeLessThanOrEqual(70)
      const description = await page.locator('meta[name="description"]').getAttribute('content')
      expect(description?.length ?? 0).toBeGreaterThan(50)
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
      expect(new URL(canonical!).pathname).toBe(path)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1)
    })
  }

  test('all JSON-LD blocks are valid JSON with a schema.org context', async ({ page }) => {
    for (const path of [KEY_PAGES.home, KEY_PAGES.treatment, KEY_PAGES.article, KEY_PAGES.doctor]) {
      await page.goto(path)
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
      expect(blocks.length, path).toBeGreaterThan(0)
      for (const raw of blocks) {
        const data = JSON.parse(raw)
        const items = Array.isArray(data) ? data : [data]
        for (const item of items) expect(item['@context']).toBe('https://schema.org')
      }
    }
  })

  test('treatment page exposes breadcrumb and medical page schema', async ({ page }) => {
    await page.goto(KEY_PAGES.treatment)
    const types = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).flatMap((raw) => {
      const d = JSON.parse(raw)
      return (Array.isArray(d) ? d : [d]).map((x) => x['@type'])
    })
    expect(types).toContain('BreadcrumbList')
    expect(types).toContain('MedicalWebPage')
  })
})

test.describe('crawling files', () => {
  test('sitemap.xml lists key URLs with trailing slashes and no admin', async ({ request }) => {
    const res = await request.get('/sitemap.xml')
    expect(res.status()).toBe(200)
    const xml = await res.text()
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
    expect(locs.length).toBeGreaterThan(50)
    for (const p of Object.values(KEY_PAGES)) expect(locs).toContain(p)
    for (const l of locs) {
      expect(l.endsWith('/'), l).toBe(true)
      expect(l.startsWith('/admin'), l).toBe(false)
    }
  })

  // Indexing is opt-in (ALLOW_INDEXING=true on the approved live deployment only).
  const indexingExpected = process.env.EXPECT_INDEXING === 'true'

  test('robots.txt matches the indexing policy', async ({ request }) => {
    const res = await request.get('/robots.txt')
    expect(res.status()).toBe(200)
    const body = await res.text()
    if (indexingExpected) {
      expect(body).toContain('Disallow: /admin/')
      expect(body).toMatch(/Sitemap: https?:\/\/\S+\/sitemap\.xml/)
    } else {
      expect(body).toMatch(/Disallow: \/\s*$/m)
    }
  })

  test('pages carry a robots meta tag matching the indexing policy', async ({ page }) => {
    await page.goto('/')
    const robots = await page.locator('meta[name="robots"]').first().getAttribute('content')
    expect(robots).toContain(indexingExpected ? 'index, follow' : 'noindex')
  })

  test('RSS feed is valid XML with items', async ({ request }) => {
    const res = await request.get('/feed.xml')
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toContain('xml')
    expect(await res.text()).toContain('<item>')
  })

  test('404 page is not indexable', async ({ page }) => {
    const res = await page.goto('/questa-pagina-non-esiste/')
    expect(res?.status()).toBe(404)
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/)
  })
})
