import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { JsonLd } from './JsonLd'
import { breadcrumbJsonLd } from '@/lib/seo/jsonld'

export type Crumb = { label: string; href: string }

/** Visible breadcrumbs + BreadcrumbList structured data. The last crumb is the current page. */
export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const all = [{ label: 'Home', href: '/' }, ...items]
  return (
    <>
      <nav aria-label="Percorso" className={className}>
        <ol className="text-stone flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.82rem]">
          {all.map((c, i) => {
            const last = i === all.length - 1
            return (
              <li key={c.href} className="flex items-center gap-1.5">
                {last ? (
                  <span aria-current="page" className="text-graphite">
                    {c.label}
                  </span>
                ) : (
                  <>
                    <Link href={c.href} className="hover:text-charcoal hover:underline">
                      {c.label}
                    </Link>
                    <ChevronRight aria-hidden className="text-taupe size-3.5" />
                  </>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </>
  )
}
