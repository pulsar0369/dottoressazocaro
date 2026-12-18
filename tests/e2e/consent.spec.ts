import { expect, test, type Page } from '@playwright/test'

/**
 * Consent behaviour when analytics IS configured. Run against a build that has a
 * GTM or GA ID set, with EXPECT_ANALYTICS=true (see README → Testing).
 * Without analytics configured the banner is intentionally not shown, which is
 * covered by journeys.spec.ts ("no analytics scripts load without consent").
 */
test.skip(process.env.EXPECT_ANALYTICS !== 'true', 'analytics not configured for this run')

const trackerRequests = (page: Page) => {
  const urls: string[] = []
  page.on('request', (r) => {
    if (/googletagmanager\.com|google-analytics\.com/.test(r.url())) urls.push(r.url())
  })
  return urls
}

test.describe('cookie consent', () => {
  test('banner is shown and nothing loads before a choice', async ({ page }) => {
    const urls = trackerRequests(page)
    await page.goto('/')
    const banner = page.getByRole('region', { name: 'Informativa sui cookie' })
    await expect(banner).toBeVisible()
    // Reject is as prominent as accept: same element type, both visible in the banner.
    await expect(banner.getByRole('button', { name: 'Rifiuta', exact: true })).toBeVisible()
    await expect(banner.getByRole('button', { name: 'Accetta', exact: true })).toBeVisible()
    await page.waitForTimeout(1500)
    expect(urls).toEqual([])
  })

  test('rejecting keeps trackers off across navigation', async ({ page }) => {
    const urls = trackerRequests(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Rifiuta', exact: true }).click()
    await expect(page.getByRole('region', { name: 'Informativa sui cookie' })).toBeHidden()
    await page.goto('/filler-labbra/')
    await page.waitForTimeout(1500)
    expect(urls).toEqual([])
    const cookie = (await page.context().cookies()).find((c) => c.name === 'zocaro_consent')
    expect(cookie).toBeDefined()
  })

  test('closing the banner with X counts as refusal', async ({ page }) => {
    const urls = trackerRequests(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Chiudi e rifiuta i cookie non necessari' }).click()
    await page.reload()
    await expect(page.getByRole('region', { name: 'Informativa sui cookie' })).toBeHidden()
    await page.waitForTimeout(1500)
    expect(urls).toEqual([])
  })

  test('accepting loads the tag manager and the choice can be changed later', async ({ page }) => {
    const urls = trackerRequests(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Accetta', exact: true }).click()
    await expect.poll(() => urls.length).toBeGreaterThan(0)
    // Preferences can be reopened from the footer.
    await page
      .getByRole('button', { name: /preferenze cookie/i })
      .first()
      .click()
    await expect(page.getByRole('dialog')).toBeVisible()
  })

  test('withdrawing consent deletes analytics cookies', async ({ page, context, baseURL }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Accetta', exact: true }).click()
    const host = new URL(baseURL!).hostname
    await context.addCookies([
      { name: '_ga', value: 'GA1.1.123.456', domain: host, path: '/' },
      { name: '_ga_TEST', value: 'GS1.1.1', domain: host, path: '/' },
    ])
    await page
      .getByRole('button', { name: /preferenze cookie/i })
      .first()
      .click()
    await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
    await page.waitForLoadState('load')
    const names = (await context.cookies()).map((c) => c.name)
    expect(names).not.toContain('_ga')
    expect(names).not.toContain('_ga_TEST')
    expect(names).toContain('zocaro_consent')
  })
})
