import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { TreatmentCategory } from '@/payload-types'
import { categoryPath } from '@/lib/utilities/paths'

export function CategoryCard({
  category,
  index,
  count,
}: {
  category: TreatmentCategory
  index?: number
  count?: number
}) {
  return (
    <article className="group border-charcoal/20 relative flex h-full flex-col border-t pt-6">
      <div className="flex items-baseline justify-between gap-4">
        {typeof index === 'number' ? (
          <span className="text-taupe-deep font-serif text-lg italic">
            {String(index + 1).padStart(2, '0')}
          </span>
        ) : null}
        {typeof count === 'number' && count > 0 ? (
          <span className="text-stone text-xs tracking-wide">
            {count === 1 ? '1 trattamento' : `${count} trattamenti`}
          </span>
        ) : null}
      </div>
      <h3 className="mt-4 font-serif text-[1.8rem] leading-tight">
        <Link href={categoryPath(category)} className="after:absolute after:inset-0">
          {category.name}
        </Link>
      </h3>
      <p className="text-graphite mt-3 text-[0.97rem]">{category.shortDescription}</p>
      <span className="text-taupe-deep mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium">
        Esplora{' '}
        <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
      </span>
    </article>
  )
}
