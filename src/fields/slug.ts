import type { Field, FieldHook } from 'payload'

export const slugify = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const formatSlug =
  (fallbackField: string): FieldHook =>
  ({ value, data, originalDoc, operation }) => {
    if (typeof value === 'string' && value.trim()) return slugify(value)
    if (operation === 'create' || !originalDoc?.slug) {
      const fallback = data?.[fallbackField] ?? originalDoc?.[fallbackField]
      if (typeof fallback === 'string') return slugify(fallback)
    }
    return value
  }

/**
 * URL slug field. Slugs must stay unique across every collection that is served
 * from the site root (see hooks/uniqueRootSlug.ts) to avoid the WordPress collision
 * bug documented in docs/AUDIT.md.
 */
export const slugField = (fallbackField = 'title', extra?: Partial<Field>): Field =>
  ({
    name: 'slug',
    label: 'Slug URL',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description:
        "Parte finale dell'indirizzo della pagina. Non modificare lo slug di pagine già pubblicate senza creare un redirect 301.",
    },
    hooks: { beforeValidate: [formatSlug(fallbackField)] },
    validate: (value: unknown) =>
      typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
        ? true
        : 'Usa solo lettere minuscole, numeri e trattini.',
    ...extra,
  }) as Field
