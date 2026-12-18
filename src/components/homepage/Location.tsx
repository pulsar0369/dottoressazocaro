import { Mail, MapPin, Phone, Clock } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import type { SiteSetting } from '@/payload-types'
import { telHref } from '@/lib/utilities/format'

/** Address and contact details. A link to Google Maps is used instead of an embedded map (no third-party cookies). */
export function Location({ settings }: { settings: SiteSetting }) {
  const a = settings.address
  const mapsUrl =
    settings.mapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${a.street}, ${a.postalCode} ${a.city}`)}`
  return (
    <Section spacing="compact" labelledBy="location-title">
      <Container className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-center">
        <div>
          <p className="eyebrow">Dove siamo</p>
          <h2 id="location-title" className="text-h2 mt-4">
            Lo studio a Torino
          </h2>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2">
          <li className="flex gap-3">
            <MapPin aria-hidden className="text-taupe mt-1 size-5 shrink-0" />
            <div>
              <p className="text-charcoal">
                {a.street}
                <br />
                {a.postalCode} {a.city}
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline text-taupe-deep mt-1 inline-block text-sm"
              >
                Indicazioni stradali<span className="sr-only"> (Google Maps, nuova finestra)</span>
              </a>
            </div>
          </li>
          <li className="flex gap-3">
            <Phone aria-hidden className="text-taupe mt-1 size-5 shrink-0" />
            <a href={telHref(settings.phone)} className="text-charcoal hover:text-taupe-deep">
              {settings.phoneDisplay}
            </a>
          </li>
          {settings.email ? (
            <li className="flex gap-3">
              <Mail aria-hidden className="text-taupe mt-1 size-5 shrink-0" />
              <a
                href={`mailto:${settings.email}`}
                className="text-charcoal hover:text-taupe-deep break-all"
              >
                {settings.email}
              </a>
            </li>
          ) : null}
          <li className="flex gap-3">
            <Clock aria-hidden className="text-taupe mt-1 size-5 shrink-0" />
            <div className="text-charcoal">
              {settings.openingHours?.length ? (
                <ul>
                  {settings.openingHours.map((o) => (
                    <li key={o.id ?? o.days}>
                      {o.days}: {o.hours}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{settings.availabilityNote || 'Su appuntamento'}</p>
              )}
            </div>
          </li>
        </ul>
      </Container>
    </Section>
  )
}
