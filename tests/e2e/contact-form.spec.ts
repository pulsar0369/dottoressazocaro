import { expect, test, type Page } from '@playwright/test'
import pg from 'pg'
import { KEY_PAGES } from './helpers'

/**
 * Contact form behaviour. Every test uses its own fake client IP (x-forwarded-for)
 * so the per-visitor rate limit starts from zero; all test emails use the
 * reserved `.test` domain and are deleted by the global teardown.
 */
const randomIp = () =>
  `198.51.100.${Math.floor(Math.random() * 250) + 1}, 10.0.0.${Math.floor(Math.random() * 250)}`
const uniqueEmail = (tag: string) =>
  `${tag}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.test`

const localDb =
  process.env.DATABASE_URL && /@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL)
    ? process.env.DATABASE_URL
    : null

async function countEnquiries(email: string): Promise<number> {
  const client = new pg.Client({ connectionString: localDb! })
  await client.connect()
  try {
    const { rows } = await client.query(
      'SELECT count(*)::int AS n FROM enquiries WHERE email = $1',
      [email],
    )
    return rows[0].n
  } finally {
    await client.end()
  }
}

async function openForm(page: Page) {
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': randomIp() })
  await page.goto(KEY_PAGES.contact)
  await expect(page.getByRole('button', { name: 'Invia la richiesta' })).toBeEnabled()
}

async function fillValid(page: Page, email: string) {
  await page.getByLabel(/Nome e cognome/).fill('Test Playwright')
  await page.getByLabel(/^Email/).fill(email)
  await page.getByLabel(/Messaggio/).fill('Richiesta di prova automatica: si prega di ignorare.')
  await page.getByRole('checkbox').check()
}

/** Simulates a visitor who has spent enough time on the form. */
const backdateStart = (page: Page) =>
  page
    .locator('input[name="startedAt"]')
    .evaluate((el: HTMLInputElement) => (el.value = String(Date.now() - 60_000)))

test.describe('contact form', () => {
  test('shows accessible errors for an empty submission', async ({ page }) => {
    await openForm(page)
    await page.getByRole('button', { name: 'Invia la richiesta' }).click()
    const alert = page.locator('main').getByRole('alert')
    await expect(alert).toContainText('Controlla i campi evidenziati')
    await expect(alert).toBeFocused()
    await expect(page.getByLabel(/Nome e cognome/)).toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator('[id$="-email-error"]')).toHaveText(
      'Inserisci un indirizzo email valido.',
    )
    await expect(
      page.getByRole('link', { name: 'Inserisci un indirizzo email valido.' }),
    ).toHaveAttribute('href', /-email$/)
  })

  test('keeps entered values after a validation error', async ({ page }) => {
    await openForm(page)
    await page.getByLabel(/Nome e cognome/).fill('Test Playwright')
    await page.getByRole('button', { name: 'Invia la richiesta' }).click()
    await expect(page.locator('main').getByRole('alert')).toBeVisible()
    await expect(page.getByLabel(/Nome e cognome/)).toHaveValue('Test Playwright')
  })

  test('warns visitors not to send health data', async ({ page }) => {
    await openForm(page)
    await expect(page.getByText(/Non inserire dati sanitari/)).toBeVisible()
  })

  test('stores a valid enquiry and confirms it', async ({ page }) => {
    const email = uniqueEmail('ok')
    await openForm(page)
    await fillValid(page, email)
    await backdateStart(page)
    await page.getByRole('button', { name: 'Invia la richiesta' }).click()
    await expect(page.getByRole('heading', { name: 'Richiesta inviata' })).toBeVisible()
    if (localDb) expect(await countEnquiries(email)).toBe(1)
  })

  test('silently drops honeypot submissions', async ({ page }) => {
    test.skip(!localDb, 'needs local database access to verify')
    const email = uniqueEmail('bot')
    await openForm(page)
    await fillValid(page, email)
    await backdateStart(page)
    await page
      .locator('input[name="website"]')
      .evaluate((el: HTMLInputElement) => (el.value = 'https://spam.example'))
    await page.getByRole('button', { name: 'Invia la richiesta' }).click()
    await expect(page.getByRole('heading', { name: 'Richiesta inviata' })).toBeVisible()
    expect(await countEnquiries(email)).toBe(0)
  })

  test('silently drops complete forms submitted too fast', async ({ page }) => {
    test.skip(!localDb, 'needs local database access to verify')
    const email = uniqueEmail('fast')
    await openForm(page)
    await fillValid(page, email)
    await page
      .locator('input[name="startedAt"]')
      .evaluate((el: HTMLInputElement) => (el.value = String(Date.now())))
    await page.getByRole('button', { name: 'Invia la richiesta' }).click()
    await expect(page.getByRole('heading', { name: 'Richiesta inviata' })).toBeVisible()
    expect(await countEnquiries(email)).toBe(0)
  })

  test('rate-limits repeated submissions from the same visitor', async ({ page }) => {
    await page.setExtraHTTPHeaders({ 'x-forwarded-for': randomIp() })
    for (let i = 0; i < 3; i++) {
      await page.goto(KEY_PAGES.contact)
      await fillValid(page, uniqueEmail(`rl${i}`))
      await backdateStart(page)
      await page.getByRole('button', { name: 'Invia la richiesta' }).click()
      await expect(page.getByRole('heading', { name: 'Richiesta inviata' })).toBeVisible()
    }
    await page.goto(KEY_PAGES.contact)
    await fillValid(page, uniqueEmail('rl-blocked'))
    await backdateStart(page)
    await page.getByRole('button', { name: 'Invia la richiesta' }).click()
    await expect(page.locator('main').getByRole('alert')).toContainText('Riprova più tardi')
  })

  test('preselects the topic from ?trattamento=', async ({ page }) => {
    await page.goto(KEY_PAGES.contact)
    const option = await page.locator('select[name="topic"] option').nth(1).getAttribute('value')
    await page.goto(`${KEY_PAGES.contact}?trattamento=${encodeURIComponent(option!)}`)
    await expect(page.locator('select[name="topic"]')).toHaveValue(option!)
  })
})
