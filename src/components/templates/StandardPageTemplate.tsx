import { AlertTriangle } from 'lucide-react'
import { CtaSection } from '@/components/shared/CtaSection'
import { PageHero } from '@/components/shared/PageHero'
import { RichText } from '@/components/shared/RichText'
import { Container } from '@/components/ui/Container'
import { pagePath } from '@/lib/utilities/paths'
import { formatDate } from '@/lib/utilities/format'
import type { Page } from '@/payload-types'

export function StandardPageTemplate({ page }: { page: Page }) {
  const isLegal = page.template === 'legal'
  return (
    <>
      <PageHero
        title={page.title}
        eyebrow={page.eyebrow}
        intro={page.intro ? <p>{page.intro}</p> : undefined}
        crumbs={[{ label: page.title, href: pagePath(page) }]}
      />
      <Container size="prose" className="py-14 md:py-20">
        {isLegal && !page.legalReviewed ? (
          <div
            role="note"
            className="border-danger bg-cream text-graphite mb-10 flex gap-3 border-l-2 p-5 text-sm"
          >
            <AlertTriangle aria-hidden className="text-danger mt-0.5 size-4 shrink-0" />
            <p>
              <strong className="text-charcoal">Documento in revisione.</strong> Questa pagina è una
              bozza in fase di verifica legale e potrebbe essere aggiornata.
            </p>
          </div>
        ) : null}
        <RichText data={page.content} />
        {isLegal ? (
          <p className="text-stone mt-12 text-sm">
            Ultimo aggiornamento: {formatDate(page.updatedAt)}
          </p>
        ) : null}
      </Container>
      {page.showContactCta ? <CtaSection context="page" /> : null}
    </>
  )
}
