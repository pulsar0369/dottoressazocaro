import Link from 'next/link'
import { MediaImage } from '@/components/ui/MediaImage'
import type { Article } from '@/payload-types'
import { articlePath } from '@/lib/utilities/paths'
import { formatDate } from '@/lib/utilities/format'

export function ArticleCard({
  article,
  headingLevel: H = 'h2',
}: {
  article: Pick<Article, 'title' | 'slug' | 'excerpt' | 'featuredImage' | 'publishedAt'>
  headingLevel?: 'h2' | 'h3'
}) {
  return (
    <article className="group relative flex h-full flex-col">
      <MediaImage
        media={article.featuredImage}
        size="card"
        sizes="(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 100vw"
        aspect="aspect-[3/2]"
        imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
        placeholderLabel="Immagine articolo"
      />
      <time
        dateTime={article.publishedAt}
        className="text-muted mt-5 text-xs font-medium tracking-wide uppercase"
      >
        {formatDate(article.publishedAt)}
      </time>
      <H className="font-display mt-2 text-[1.5rem] leading-snug">
        <Link
          href={articlePath(article)}
          className="group-hover:text-accent-deep after:absolute after:inset-0"
        >
          {article.title}
        </Link>
      </H>
      <p className="text-ink-soft mt-2 line-clamp-3 text-[0.95rem]">{article.excerpt}</p>
    </article>
  )
}
