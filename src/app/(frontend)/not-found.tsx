import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { BLOG_INDEX_PATH, CONTACT_PATH, TREATMENTS_INDEX_PATH } from '@/lib/utilities/paths'

// Next.js adds `noindex` to not-found responses automatically.
export const metadata = { title: 'Pagina non trovata' }

export default function NotFound() {
  return (
    <Container className="py-24 md:py-32">
      <p className="eyebrow">Errore 404</p>
      <h1 className="text-h1 mt-4">Pagina non trovata</h1>
      <p className="text-lead text-ink-soft mt-6 max-w-xl">
        La pagina che cerchi potrebbe essere stata spostata. Puoi partire da una di queste sezioni:
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/">Torna alla homepage</ButtonLink>
        <ButtonLink href={TREATMENTS_INDEX_PATH} variant="secondary">
          Trattamenti
        </ButtonLink>
      </div>
      <p className="text-muted mt-8 text-sm">
        Oppure visita il{' '}
        <Link href={BLOG_INDEX_PATH} className="link-underline">
          blog
        </Link>{' '}
        o{' '}
        <Link href={CONTACT_PATH} className="link-underline">
          contattaci
        </Link>
        .
      </p>
    </Container>
  )
}
