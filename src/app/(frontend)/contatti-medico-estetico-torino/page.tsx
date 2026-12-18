import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { ContactForm } from '@/components/contact/ContactForm'
import { FaqAccordion } from '@/components/shared/FaqAccordion'
import { PageHero } from '@/components/shared/PageHero'
import { RichText } from '@/components/shared/RichText'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { getCategories, getFaqs, getPageBySlug, getSiteSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo/metadata'
import { telHref, whatsappHref } from '@/lib/utilities/format'
import { CONTACT_PATH } from '@/lib/utilities/paths'

export const revalidate = 3600
const SLUG = 'contatti-medico-estetico-torino'

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPageBySlug(SLUG), getSiteSettings()])
  return buildMetadata({
    title: page?.title ?? 'Contatti',
    description: page?.intro,
    path: CONTACT_PATH,
    meta: page?.meta,
    settings,
  })
}

export default async function ContactPage() {
  const [page, settings, categories, faqs] = await Promise.all([
    getPageBySlug(SLUG),
    getSiteSettings(),
    getCategories(),
    getFaqs('contatti'),
  ])
  const a = settings.address
  const mapsUrl =
    settings.mapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${a.street}, ${a.postalCode} ${a.city}`)}`
  const topics = [...categories.map((c) => c.name), 'Prima visita', 'Informazioni generali']

  return (
    <>
      <PageHero
        title={page?.title ?? 'Contatti'}
        eyebrow={page?.eyebrow}
        intro={page?.intro ? <p>{page.intro}</p> : undefined}
        crumbs={[{ label: page?.title ?? 'Contatti', href: CONTACT_PATH }]}
      />

      <Container className="grid gap-16 py-14 md:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <h2 className="text-h2">Lo studio</h2>
          <ul className="mt-8 space-y-7">
            <li className="flex gap-4">
              <MapPin aria-hidden className="text-taupe mt-1 size-5 shrink-0" />
              <div>
                <p className="text-charcoal font-medium">Indirizzo</p>
                <address className="text-graphite not-italic">
                  {a.street}
                  <br />
                  {a.postalCode} {a.city}
                </address>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-taupe-deep mt-1 inline-block text-sm"
                >
                  Apri in Google Maps<span className="sr-only"> (nuova finestra)</span>
                </a>
              </div>
            </li>
            <li className="flex gap-4">
              <Phone aria-hidden className="text-taupe mt-1 size-5 shrink-0" />
              <div>
                <p className="text-charcoal font-medium">Telefono</p>
                <a href={telHref(settings.phone)} className="text-graphite hover:text-charcoal">
                  {settings.phoneDisplay}
                </a>
              </div>
            </li>
            {settings.whatsapp ? (
              <li className="flex gap-4">
                <MessageCircle aria-hidden className="text-taupe mt-1 size-5 shrink-0" />
                <div>
                  <p className="text-charcoal font-medium">WhatsApp</p>
                  <a
                    href={whatsappHref(settings.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-graphite hover:text-charcoal"
                  >
                    Scrivici su WhatsApp<span className="sr-only"> (nuova finestra)</span>
                  </a>
                </div>
              </li>
            ) : null}
            {settings.email ? (
              <li className="flex gap-4">
                <Mail aria-hidden className="text-taupe mt-1 size-5 shrink-0" />
                <div>
                  <p className="text-charcoal font-medium">Email</p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-graphite hover:text-charcoal break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </li>
            ) : null}
            <li className="flex gap-4">
              <Clock aria-hidden className="text-taupe mt-1 size-5 shrink-0" />
              <div>
                <p className="text-charcoal font-medium">Orari</p>
                {settings.openingHours?.length ? (
                  <ul className="text-graphite">
                    {settings.openingHours.map((o) => (
                      <li key={o.id ?? o.days}>
                        {o.days}: {o.hours}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-graphite">{settings.availabilityNote || 'Su appuntamento'}</p>
                )}
              </div>
            </li>
          </ul>
          {page?.content ? <RichText data={page.content} className="mt-10" /> : null}
        </div>

        <section aria-labelledby="form-title" className="border-sand bg-ivory border p-6 sm:p-10">
          <h2 id="form-title" className="text-h2">
            Richiedi una visita
          </h2>
          <p className="text-graphite mt-3 mb-8">
            Compila il modulo: riceverai una risposta via email o telefono.
          </p>
          <Suspense fallback={<div className="min-h-96" aria-busy="true" />}>
            <ContactForm topics={topics} />
          </Suspense>
        </section>
      </Container>

      {faqs.length ? (
        <Section tone="cream" labelledBy="contact-faq" spacing="compact">
          <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <h2 id="contact-faq" className="text-h2">
              Domande e risposte
            </h2>
            <FaqAccordion items={faqs.map((f) => ({ question: f.question, answer: f.answer }))} />
          </Container>
        </Section>
      ) : null}
    </>
  )
}
