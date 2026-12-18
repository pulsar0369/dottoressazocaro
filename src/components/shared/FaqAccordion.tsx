import { Plus } from 'lucide-react'
import { JsonLd } from './JsonLd'
import { faqJsonLd } from '@/lib/seo/jsonld'
import { cn } from '@/lib/utilities/cn'

export type FaqItem = { question: string; answer: string }

/**
 * Native <details>/<summary>: keyboard and screen-reader accessible, works without JS.
 * FAQPage structured data is emitted only for FAQs that are visible on the page.
 */
export function FaqAccordion({
  items,
  className,
  withSchema = true,
}: {
  items: FaqItem[]
  className?: string
  withSchema?: boolean
}) {
  if (!items.length) return null
  return (
    <div className={cn('divide-sand border-sand divide-y border-y', className)}>
      {items.map((f) => (
        <details key={f.question} className="group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-left [&::-webkit-details-marker]:hidden">
            <span className="text-charcoal font-serif text-[1.35rem] leading-snug">
              {f.question}
            </span>
            <Plus
              aria-hidden
              className="text-taupe mt-1.5 size-5 shrink-0 transition-transform duration-300 group-open:rotate-45"
            />
          </summary>
          <div className="text-graphite -mt-1 max-w-3xl pb-7 whitespace-pre-line">{f.answer}</div>
        </details>
      ))}
      {withSchema ? <JsonLd data={faqJsonLd(items)} /> : null}
    </div>
  )
}
