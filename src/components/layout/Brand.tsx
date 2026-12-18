import Link from 'next/link'

export function Brand({
  name,
  tagline,
  onDark = false,
}: {
  name: string
  tagline: string
  onDark?: boolean
}) {
  return (
    <Link href="/" className="group inline-flex items-center gap-3 leading-none">
      <span
        aria-hidden
        className="from-primary to-accent-deep text-surface font-display hidden size-10 shrink-0 place-items-center rounded-xl bg-linear-to-br text-sm font-bold shadow-[0_8px_20px_-10px_rgb(14_74_88/0.8)] sm:grid"
      >
        GZ
      </span>
      <span className="inline-flex flex-col">
        <span
          className={`font-display text-[1.15rem] font-bold tracking-tight whitespace-nowrap sm:text-[1.3rem] ${onDark ? 'text-surface' : 'text-ink'}`}
        >
          {name}
        </span>
        <span
          className={`sm:tracking-eyebrow mt-1.5 text-[0.6rem] font-semibold tracking-[0.14em] whitespace-nowrap uppercase sm:text-[0.65rem] ${onDark ? 'text-line' : 'text-accent-deep'}`}
        >
          {tagline}
        </span>
      </span>
      <span className="sr-only">– torna alla homepage</span>
    </Link>
  )
}
