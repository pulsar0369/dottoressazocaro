import { expect, test } from '@playwright/test'
import { slugify } from '../../src/fields/slug'
import { telHref, whatsappHref } from '../../src/lib/utilities/format'
import { blogPagePath, categoryPath, pagePath, treatmentPath } from '../../src/lib/utilities/paths'
import { legacyRedirects } from '../../src/lib/seo/legacyRedirects'

test('slugify handles Italian accents and punctuation', () => {
  expect(slugify('Medicina Estetica: è più bello?')).toBe('medicina-estetica-e-piu-bello')
  expect(slugify('  Filler   labbra  ')).toBe('filler-labbra')
})

test('paths keep trailing slashes', () => {
  expect(treatmentPath({ slug: 'filler-labbra' })).toBe('/filler-labbra/')
  expect(pagePath({ slug: 'home' })).toBe('/')
  expect(blogPagePath(1)).toBe('/blog-di-medicina-estetica/')
  expect(blogPagePath(2)).toBe('/blog-di-medicina-estetica/page/2/')
  expect(categoryPath({ slug: 'criolipolisi', urlPlacement: 'root' })).toBe('/criolipolisi/')
  expect(categoryPath({ slug: 'laser', urlPlacement: 'nested' })).toBe(
    '/trattamenti-medicina-estetica-torino/laser/',
  )
})

test('phone link helpers strip formatting', () => {
  expect(telHref('+39 333 123 4567')).toBe('tel:+393331234567')
  expect(whatsappHref('+39 333 123 4567')).toMatch(/^https:\/\/wa\.me\/393331234567/)
})

test('legacy redirects are permanent 301s with trailing slashes', () => {
  expect(legacyRedirects.length).toBeGreaterThan(5)
  for (const r of legacyRedirects) {
    expect(r, r.source).toMatchObject({ statusCode: 301 })
    expect(r.source.startsWith('/'), r.source).toBe(true)
  }
})
