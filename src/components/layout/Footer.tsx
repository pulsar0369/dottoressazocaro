import Link from 'next/link'
import { Container } from '@/components/ui/Container'
import { ConsentPreferencesButton } from '@/components/consent/ConsentPreferencesButton'
import type { SiteSetting, TreatmentCategory } from '@/payload-types'
import { categoryPath, CONTACT_PATH, DOCTOR_PATH, BLOG_INDEX_PATH } from '@/lib/utilities/paths'
import { telHref } from '@/lib/utilities/format'
import { Brand } from './Brand'

const socialLabel: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
}

export function Footer({
  settings,
  categories,
}: {
  settings: SiteSetting
  categories: TreatmentCategory[]
}) {
  const a = settings.address
  const year = new Date().getFullYear()
  return (
    <footer className="bg-espresso text-sand pb-24 sm:pb-0">
      <Container className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Brand
            name={settings.doctorName}
            tagline="Medicina estetica · Terapia del dolore"
            onDark
          />
          <p className="text-sand mt-6 max-w-sm text-[0.95rem] leading-relaxed">
            {settings.professionalTitle}
          </p>
          {settings.footerText ? (
            <p className="text-linen mt-4 max-w-sm text-sm">{settings.footerText}</p>
          ) : null}
        </div>

        <div className="lg:col-span-3">
          <h2 className="eyebrow text-linen">Trattamenti</h2>
          <ul className="mt-5 space-y-2.5 text-[0.95rem]">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={categoryPath(c)} className="text-sand hover:text-ivory">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="eyebrow text-linen">Studio</h2>
          <ul className="mt-5 space-y-2.5 text-[0.95rem]">
            <li>
              <Link href={DOCTOR_PATH} className="text-sand hover:text-ivory">
                Chi sono
              </Link>
            </li>
            <li>
              <Link href={BLOG_INDEX_PATH} className="text-sand hover:text-ivory">
                Blog
              </Link>
            </li>
            <li>
              <Link href={CONTACT_PATH} className="text-sand hover:text-ivory">
                Contatti
              </Link>
            </li>
          </ul>
          {settings.socialLinks?.length ? (
            <>
              <h2 className="eyebrow text-linen mt-8">Social</h2>
              <ul className="mt-4 space-y-2.5 text-[0.95rem]">
                {settings.socialLinks.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sand hover:text-ivory"
                    >
                      {socialLabel[s.platform] ?? s.platform}
                      <span className="sr-only"> (si apre in una nuova finestra)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>

        <div className="lg:col-span-3">
          <h2 className="eyebrow text-linen">Contatti</h2>
          <address className="mt-5 space-y-2.5 text-[0.95rem] not-italic">
            <p>
              {a.street}
              <br />
              {a.postalCode} {a.city}
            </p>
            <p>
              <a href={telHref(settings.phone)} className="text-sand hover:text-ivory">
                {settings.phoneDisplay}
              </a>
            </p>
            {settings.email ? (
              <p>
                <a href={`mailto:${settings.email}`} className="text-sand hover:text-ivory">
                  {settings.email}
                </a>
              </p>
            ) : null}
            {settings.availabilityNote ? (
              <p className="text-linen">{settings.availabilityNote}</p>
            ) : null}
          </address>
        </div>
      </Container>

      <div className="border-ivory/10 border-t">
        <Container className="text-linen flex flex-col gap-4 py-6 text-[0.8rem] lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {year} {settings.practiceName}
            {settings.vatNumber ? ` · P. IVA ${settings.vatNumber}` : ''}
            {settings.medicalRegistration ? ` · ${settings.medicalRegistration}` : ''}
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {(settings.legalLinks ?? []).map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-ivory">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <ConsentPreferencesButton className="hover:text-ivory" />
            </li>
          </ul>
        </Container>
      </div>
    </footer>
  )
}
