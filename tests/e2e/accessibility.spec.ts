import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { KEY_PAGES } from './helpers'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

test.describe('accessibility (axe, WCAG 2.2 AA rules)', () => {
  for (const [name, path] of Object.entries(KEY_PAGES)) {
    for (const width of [390, 1440]) {
      test(`${name} @${width}px has no axe violations`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await page.goto(path)
        await page.emulateMedia({ reducedMotion: 'reduce' })
        const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze()
        const summary = violations.map(
          (v) =>
            `${v.id} (${v.impact}): ${v.nodes
              .map((n) => n.target.join(' '))
              .slice(0, 3)
              .join(' | ')}`,
        )
        expect(summary, summary.join('\n')).toEqual([])
      })
    }
  }

  test('skip link moves focus to main content', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: /vai al contenuto/i })
    await expect(skip).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#contenuto/)
  })

  test('mobile menu dialog is keyboard operable', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const open = page.getByRole('button', { name: /apri il menu/i })
    await open.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(open).toBeFocused()
  })

  test('FAQ accordion works with the keyboard', async ({ page }) => {
    await page.goto(KEY_PAGES.contact)
    const summary = page.locator('details summary').first()
    test.skip((await summary.count()) === 0, 'no FAQs on this page')
    await summary.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('details').first()).toHaveAttribute('open', '')
  })
})
