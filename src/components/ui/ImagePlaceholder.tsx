import { cn } from '@/lib/utilities/cn'

/**
 * Clearly identified placeholder used until the practice supplies approved photography.
 * Deliberately abstract: it never imitates a person, the doctor or a clinical result.
 */
export function ImagePlaceholder({
  label = 'Fotografia da fornire',
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <div
      role="img"
      aria-label={`Segnaposto: ${label}`}
      className={cn(
        'relative flex items-start overflow-hidden bg-[linear-gradient(135deg,var(--color-tint),var(--color-line))]',
        className,
      )}
    >
      <svg
        aria-hidden="true"
        className="text-line-strong/70 absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id="zocaro-lines"
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <line x1="0" y1="0" x2="0" y2="28" stroke="currentColor" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#zocaro-lines)" />
      </svg>
      <span className="bg-surface/90 text-muted relative m-4 rounded-full px-3 py-1 text-[0.7rem] font-medium tracking-wide uppercase">
        {label}
      </span>
    </div>
  )
}
