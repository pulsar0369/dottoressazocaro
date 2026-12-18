import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { MediaImage } from '@/components/ui/MediaImage'
import type { Treatment, TreatmentCategory } from '@/payload-types'
import { treatmentPath } from '@/lib/utilities/paths'

type Props = {
  treatment: Pick<Treatment, 'title' | 'slug' | 'excerpt' | 'featuredImage' | 'category'>
  headingLevel?: 'h2' | 'h3'
}

export function TreatmentCard({ treatment, headingLevel: H = 'h3' }: Props) {
  const category =
    typeof treatment.category === 'object' ? (treatment.category as TreatmentCategory) : null
  return (
    <article className="group card card-hover relative flex h-full flex-col overflow-hidden p-2">
      <MediaImage
        media={treatment.featuredImage}
        size="card"
        sizes="(min-width: 1280px) 24rem, (min-width: 768px) 45vw, 100vw"
        aspect="aspect-[4/3]"
        className="rounded-[1.1rem]"
        imgClassName="transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[1.03]"
        placeholderLabel="Immagine del trattamento da fornire"
      />
      <div className="flex flex-1 flex-col p-5">
        {category ? <p className="eyebrow mb-3 text-[0.68rem]">{category.name}</p> : null}
        <H className="text-ink font-display text-[1.3rem] leading-snug font-semibold">
          <Link
            href={treatmentPath(treatment)}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {treatment.title}
          </Link>
        </H>
        <p className="text-ink-soft mt-3 line-clamp-3 text-[0.95rem]">{treatment.excerpt}</p>
        <span className="text-accent-deep mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">
          Scopri il trattamento
          <ArrowUpRight
            aria-hidden
            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>
      {/* Focus ring for the stretched link */}
      <span
        aria-hidden
        className="ring-accent-deep rounded-card pointer-events-none absolute inset-0 ring-offset-2 group-has-[a:focus-visible]:ring-2"
      />
    </article>
  )
}
