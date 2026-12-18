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
    <article className="group border-sand bg-ivory hover:border-linen relative flex h-full flex-col border transition-colors duration-300">
      <MediaImage
        media={treatment.featuredImage}
        size="card"
        sizes="(min-width: 1280px) 24rem, (min-width: 768px) 45vw, 100vw"
        aspect="aspect-[4/3]"
        imgClassName="transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[1.03]"
        placeholderLabel="Immagine del trattamento da fornire"
      />
      <div className="flex flex-1 flex-col p-6">
        {category ? <p className="eyebrow mb-3 text-[0.68rem]">{category.name}</p> : null}
        <H className="text-charcoal font-serif text-[1.55rem] leading-tight">
          <Link
            href={treatmentPath(treatment)}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {treatment.title}
          </Link>
        </H>
        <p className="text-graphite mt-3 line-clamp-3 text-[0.95rem]">{treatment.excerpt}</p>
        <span className="text-taupe-deep mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium">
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
        className="ring-taupe-deep pointer-events-none absolute inset-0 ring-offset-2 group-has-[a:focus-visible]:ring-2"
      />
    </article>
  )
}
