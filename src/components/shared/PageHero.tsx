import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'
import { Breadcrumbs, type Crumb } from './Breadcrumbs'

type Props = {
  title: string
  eyebrow?: string | null
  intro?: ReactNode
  crumbs: Crumb[]
  aside?: ReactNode
}

/** Header block for inner pages: breadcrumbs, single H1, intro. */
export function PageHero({ title, eyebrow, intro, crumbs, aside }: Props) {
  return (
    <div className="border-sand bg-cream/60 border-b">
      <Container className="pt-8 pb-14 md:pb-20">
        <Breadcrumbs items={crumbs} />
        <div className={aside ? 'mt-10 grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]' : 'mt-10'}>
          <div className="max-w-3xl">
            {eyebrow ? <p className="eyebrow mb-4">{eyebrow}</p> : null}
            <h1 className="text-h1">{title}</h1>
            {intro ? <div className="text-lead text-graphite mt-6">{intro}</div> : null}
          </div>
          {aside}
        </div>
      </Container>
    </div>
  )
}
