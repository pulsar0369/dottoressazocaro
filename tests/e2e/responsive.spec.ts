import { expect, test } from '@playwright/test'
import { KEY_PAGES } from './helpers'

const WIDTHS = [360, 390, 768, 1024, 1440]

test.describe('responsive layout', () => {
  for (const width of WIDTHS) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const path of Object.values(KEY_PAGES)) {
        await page.goto(path)
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        )
        expect(overflow, `${path} overflows by ${overflow}px`).toBeLessThanOrEqual(0)
      }
    })

    test(`header fits and exposes the right navigation at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      const desktopNav = page.getByRole('navigation', { name: 'Navigazione principale' })
      const menuButton = page.getByRole('button', { name: /apri il menu/i })
      if (width >= 1280) {
        await expect(desktopNav).toBeVisible()
        await expect(menuButton).toBeHidden()
      } else {
        await expect(desktopNav).toBeHidden()
        await expect(menuButton).toBeVisible()
      }
      const header = page.locator('header').first()
      const box = await header.boundingBox()
      expect(box!.height).toBeLessThan(120)
    })
  }

  test('mobile action bar offers call and contact on phones only', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const bar = page.getByRole('navigation', { name: /azioni rapide/i })
    await expect(bar).toBeVisible()
    await page.setViewportSize({ width: 1440, height: 900 })
    await expect(bar).toBeHidden()
  })
})
