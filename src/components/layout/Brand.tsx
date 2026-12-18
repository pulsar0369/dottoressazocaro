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
    <Link href="/" className="group inline-flex flex-col leading-none">
      <span
        className={`font-serif text-[1.35rem] font-medium tracking-tight whitespace-nowrap sm:text-[1.55rem] ${onDark ? 'text-ivory' : 'text-charcoal'}`}
      >
        {name}
      </span>
      <span
        className={`sm:tracking-eyebrow mt-1.5 text-[0.6rem] font-semibold tracking-[0.14em] whitespace-nowrap uppercase sm:text-[0.65rem] ${onDark ? 'text-sand' : 'text-taupe-deep'}`}
      >
        {tagline}
      </span>
      <span className="sr-only">– torna alla homepage</span>
    </Link>
  )
}
