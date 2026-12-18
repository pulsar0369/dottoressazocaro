import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'
import { MediaImage } from '@/components/ui/MediaImage'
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
    <article className="group card card-hover relative flex h-full flex-col overflow-hidden p-2">
      {category.image && typeof category.image === 'object' ? (
        <MediaImage
          media={category.image}
          size="card"
          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 100vw"
          aspect="aspect-[16/10]"
          className="rounded-[1.1rem]"
          imgClassName="transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[1.04]"
        />
      ) : null}
      <div className="relative flex flex-1 flex-col p-5">
        <span
          aria-hidden
          className="bg-glow/40 pointer-events-none absolute -top-16 -right-16 size-40 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        />
        <div className="flex items-center justify-between gap-4">
          <span className="from-tint to-glow/50 text-primary grid size-12 place-items-center rounded-2xl bg-linear-to-br">
            {typeof index === 'number' ? (
              <span className="font-display text-base font-bold">
                {String(index + 1).padStart(2, '0')}
              </span>
            ) : (
              <Sparkles aria-hidden className="size-5" />
            )}
          </span>
          {typeof count === 'number' && count > 0 ? (
            <span className="bg-tint text-accent-deep rounded-full px-3 py-1 text-xs font-medium">
              {count === 1 ? '1 trattamento' : `${count} trattamenti`}
            </span>
          ) : null}
        </div>
        <h3 className="text-h3 mt-6">
          <Link
            href={categoryPath(category)}
            className="after:rounded-card after:absolute after:inset-0 focus-visible:outline-none"
          >
            {category.name}
          </Link>
        </h3>
        <p className="text-ink-soft mt-3 text-[0.97rem]">{category.shortDescription}</p>
        <span className="text-accent-deep mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold">
          Esplora{' '}
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform group-hover:translate-x-1"
          />
        </span>
      </div>
      <span
        aria-hidden
        className="ring-accent-deep rounded-card pointer-events-none absolute inset-0 ring-offset-2 group-has-[a:focus-visible]:ring-2"
      />
    </article>
  )
}
