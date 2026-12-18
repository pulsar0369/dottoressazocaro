import { expect, test } from '@playwright/test'
import { KEY_PAGES } from './helpers'

test.describe('user journeys', () => {
  test('home → treatments menu → treatment → book', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.goto(KEY_PAGES.treatmentsIndex)
    await page.locator('main a[href="/filler-labbra/"]').first().click()
    await expect(page).toHaveURL(/\/filler-labbra\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.locator('main a[href^="/contatti-medico-estetico-torino/"]').first().click()
    await expect(page).toHaveURL(/\/contatti-medico-estetico-torino\//)
    await expect(page.getByRole('button', { name: 'Invia la richiesta' })).toBeVisible()
  })

  test('mobile: open menu and reach the doctor page', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await page.getByRole('button', { name: /apri il menu/i }).click()
    await page.getByRole('dialog').locator('a[href="/medico-estetico-torino/"]').first().click()
    await expect(page).toHaveURL(/\/medico-estetico-torino\/$/)
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  test('blog index paginates and links to articles', async ({ page }) => {
    await page.goto(KEY_PAGES.blog)
    const firstArticle = page.locator('main article a').first()
    await expect(firstArticle).toBeVisible()
    const next = page.getByRole('link', { name: /successiv|pagina 2/i }).first()
    if (await next.count()) {
      await next.click()
      await expect(page).toHaveURL(/\/page\/2\/$/)
    }
  })

  test('desktop treatments dropdown opens and closes with Escape', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const trigger = page
      .getByRole('navigation', { name: 'Navigazione principale' })
      .locator('button[aria-expanded]')
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Escape')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  test('phone and WhatsApp links are well formed', async ({ page }) => {
    await page.goto(KEY_PAGES.contact)
    const tel = page.locator('main a[href^="tel:"]').first()
    await expect(tel).toHaveAttribute('href', /^tel:\+?\d{6,}$/)
    const wa = page.locator('a[href^="https://wa.me/"]').first()
    if (await wa.count()) await expect(wa).toHaveAttribute('rel', /noopener/)
  })

  test('no analytics scripts load without consent', async ({ page }) => {
    const thirdParty: string[] = []
    page.on('request', (r) => {
      if (/googletagmanager|google-analytics|doubleclick/.test(r.url())) thirdParty.push(r.url())
    })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    expect(thirdParty).toEqual([])
  })
})
