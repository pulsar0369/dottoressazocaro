import {
  type JSXConvertersFunction,
  LinkJSXConverter,
  RichText as LexicalRichText,
} from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import Image from 'next/image'
import type { Media } from '@/payload-types'
import { cn } from '@/lib/utilities/cn'
import { categoryPath } from '@/lib/utilities/paths'

type DocRef = { relationTo: string; value: unknown }

const internalDocToHref = ({ linkNode }: { linkNode: { fields: { doc?: DocRef | null } } }) => {
  const ref = linkNode.fields.doc
  if (!ref || typeof ref.value !== 'object' || !ref.value) return '#'
  const value = ref.value as { slug?: string; urlPlacement?: 'nested' | 'root' }
  if (ref.relationTo === 'treatment-categories') return categoryPath(value)
  return `/${value.slug}/`
}

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({ internalDocToHref: internalDocToHref as never }),
  upload: ({ node }) => {
    const media = (node as unknown as { value?: Media }).value
    if (!media || typeof media !== 'object' || !media.url) return null
    return (
      <figure className="my-10">
        <Image
          src={media.sizes?.card?.url || media.url}
          alt={media.alt ?? ''}
          width={media.sizes?.card?.width || media.width || 960}
          height={media.sizes?.card?.height || media.height || 720}
          sizes="(min-width: 768px) 44rem, 100vw"
          className="h-auto w-full"
        />
        {media.caption ? (
          <figcaption className="text-stone mt-3 text-sm">{media.caption}</figcaption>
        ) : null}
      </figure>
    )
  },
})

type Props = { data?: SerializedEditorState | Record<string, unknown> | null; className?: string }

/** Renders Lexical rich text from the CMS with the site's typography. */
export function RichText({ data, className }: Props) {
  if (!data || !(data as SerializedEditorState).root?.children?.length) return null
  return (
    <LexicalRichText
      data={data as SerializedEditorState}
      converters={converters}
      className={cn('prose-zocaro', className)}
    />
  )
}
