import Image from 'next/image'
import type { Media } from '@/payload-types'
import { cn } from '@/lib/utilities/cn'
import { ImagePlaceholder } from './ImagePlaceholder'

type Props = {
  media?: number | Media | null
  sizes: string
  className?: string
  imgClassName?: string
  priority?: boolean
  fill?: boolean
  size?: 'thumbnail' | 'card' | 'hero'
  placeholderLabel?: string
  aspect?: string
}

/**
 * Renders a CMS image through next/image (AVIF/WebP, responsive, lazy by default)
 * or a clearly labelled placeholder when no approved image is available.
 */
export function MediaImage({
  media,
  sizes,
  className,
  imgClassName,
  priority,
  fill = true,
  size,
  placeholderLabel,
  aspect = 'aspect-[4/3]',
}: Props) {
  if (!media || typeof media === 'number' || !media.url) {
    return <ImagePlaceholder label={placeholderLabel} className={cn(aspect, className)} />
  }
  const variant = size ? media.sizes?.[size] : undefined
  const src = variant?.url || media.url
  const focal =
    typeof media.focalX === 'number' && typeof media.focalY === 'number'
      ? `${media.focalX}% ${media.focalY}%`
      : 'center'

  if (!fill) {
    return (
      <Image
        src={src}
        alt={media.alt ?? ''}
        width={variant?.width || media.width || 1200}
        height={variant?.height || media.height || 900}
        sizes={sizes}
        priority={priority}
        className={cn('h-auto w-full', imgClassName, className)}
      />
    )
  }
  return (
    <div className={cn('relative overflow-hidden bg-cream', aspect, className)}>
      <Image
        src={src}
        alt={media.alt ?? ''}
        fill
        sizes={sizes}
        priority={priority}
        className={cn('object-cover', imgClassName)}
        style={{ objectPosition: focal }}
      />
    </div>
  )
}
