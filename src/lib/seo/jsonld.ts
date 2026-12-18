import type { Article, DoctorProfile, Media, SiteSetting, Treatment } from '@/payload-types'
import { absoluteUrl, DOCTOR_PATH, getSiteUrl } from '@/lib/utilities/paths'

/**
 * Structured data built ONLY from verified CMS fields. No ratings, reviews,
 * prices or unsupported properties (docs/AUDIT.md §6).
 */
const CLINIC_ID = () => `${getSiteUrl()}/#studio`
const PHYSICIAN_ID = () => `${getSiteUrl()}/#medico`
const WEBSITE_ID = () => `${getSiteUrl()}/#website`

const img = (m?: number | Media | null) =>
  m && typeof m === 'object' && m.url ? absoluteUrl(m.url) : undefined

const postalAddress = (s: SiteSetting) => ({
  '@type': 'PostalAddress',
  streetAddress: s.address.street,
  postalCode: s.address.postalCode,
  addressLocality: s.address.city,
  ...(s.address.province ? { addressRegion: s.address.province } : {}),
  addressCountry: s.address.country || 'IT',
})

const clean = <T extends Record<string, unknown>>(o: T): T =>
  Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ) as T

export function siteJsonLd(
  s: SiteSetting,
  doctor?: Pick<DoctorProfile, 'name' | 'portrait'> | null,
) {
  const sameAs = (s.socialLinks ?? []).map((l) => l.url)
  const hasGeo = typeof s.geo?.latitude === 'number' && typeof s.geo?.longitude === 'number'
  return [
    clean({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': WEBSITE_ID(),
      url: getSiteUrl(),
      name: s.practiceName,
      inLanguage: 'it-IT',
      publisher: { '@id': CLINIC_ID() },
    }),
    clean({
      '@context': 'https://schema.org',
      '@type': 'MedicalClinic',
      '@id': CLINIC_ID(),
      name: s.practiceName,
      url: getSiteUrl(),
      telephone: s.phone,
      email: s.email || undefined,
      address: postalAddress(s),
      geo: hasGeo
        ? { '@type': 'GeoCoordinates', latitude: s.geo!.latitude, longitude: s.geo!.longitude }
        : undefined,
      hasMap: s.mapsUrl || undefined,
      areaServed: s.serviceArea ? { '@type': 'City', name: s.serviceArea } : undefined,
      logo: img(s.logo),
      image: img(s.defaultOgImage) ?? img(doctor?.portrait),
      vatID: s.vatNumber || undefined,
      sameAs: sameAs.length ? sameAs : undefined,
      employee: { '@id': PHYSICIAN_ID() },
    }),
  ]
}

export function physicianJsonLd(s: SiteSetting, d: DoctorProfile) {
  const universities = (d.credentials ?? [])
    .filter((c) => c.institution && /universit/i.test(c.institution) && !c.inProgress)
    .map((c) => ({ '@type': 'CollegeOrUniversity', name: c.institution }))
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Physician',
    '@id': PHYSICIAN_ID(),
    name: d.name,
    description: d.summary,
    url: absoluteUrl(DOCTOR_PATH),
    image: img(d.portrait),
    telephone: s.phone,
    address: postalAddress(s),
    alumniOf: universities.length ? universities : undefined,
    parentOrganization: { '@id': CLINIC_ID() },
  })
}

export function treatmentJsonLd(t: Treatment, path: string) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    '@id': `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name: t.title,
    description: t.excerpt,
    inLanguage: 'it-IT',
    isPartOf: { '@id': WEBSITE_ID() },
    about: { '@type': 'MedicalProcedure', name: t.title },
    image: img(t.featuredImage),
    lastReviewed:
      t.clinicalReview === 'approved' && t.clinicalReviewedAt
        ? t.clinicalReviewedAt.slice(0, 10)
        : undefined,
    reviewedBy: t.clinicalReview === 'approved' ? { '@id': PHYSICIAN_ID() } : undefined,
    dateModified: t.updatedAt,
  })
}

export function articleJsonLd(a: Article, path: string) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${absoluteUrl(path)}#article`,
    headline: a.title,
    description: a.excerpt,
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    inLanguage: 'it-IT',
    datePublished: a.publishedAt,
    dateModified: a.updatedAt,
    image: img(a.featuredImage),
    author: {
      '@type': 'Person',
      name: a.authorName || 'Dott.ssa Gaia Zocaro',
      url: absoluteUrl(DOCTOR_PATH),
    },
    publisher: { '@id': CLINIC_ID() },
  })
}

export function breadcrumbJsonLd(items: { label: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      item: absoluteUrl(c.href),
    })),
  }
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  if (!items.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}
