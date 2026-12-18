import { CalendarDays, MessageCircle, Phone } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { getSiteSettings } from '@/lib/data'
import { telHref, whatsappHref } from '@/lib/utilities/format'
import { CONTACT_PATH } from '@/lib/utilities/paths'

type Props = { title?: string; text?: string; context?: string }

/** Appointment call-to-action used at the end of most pages. */
export async function CtaSection({
  title = 'Prenota una visita',
  text = 'Ogni percorso inizia da una valutazione medica personalizzata. Scrivici o chiamaci per fissare un appuntamento nello studio di Torino.',
  context = 'cta_section',
}: Props) {
  const s = await getSiteSettings()
  return (
    <Section tone="dark" spacing="compact" labelledBy="cta-title">
      <Container className="grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="eyebrow text-sand">Appuntamenti</p>
          <h2 id="cta-title" className="text-h2 mt-4">
            {title}
          </h2>
          <p className="text-lead text-sand mt-5 max-w-xl">{text}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-col lg:items-stretch">
          <ButtonLink
            href={CONTACT_PATH}
            variant="light"
            size="lg"
            data-track="appointment_cta_click"
            data-track-label={context}
          >
            <CalendarDays aria-hidden className="size-5" /> Richiedi un appuntamento
          </ButtonLink>
          <div className="grid gap-3 sm:grid-cols-2">
            <a
              href={telHref(s.phone)}
              className="border-ivory/30 text-ivory hover:bg-ivory/10 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-5"
            >
              <Phone aria-hidden className="size-4" /> {s.phoneDisplay}
            </a>
            {s.whatsapp ? (
              <a
                href={whatsappHref(s.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="border-ivory/30 text-ivory hover:bg-ivory/10 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-5"
              >
                <MessageCircle aria-hidden className="size-4" /> WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </Container>
    </Section>
  )
}
