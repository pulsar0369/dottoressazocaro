import type { CollectionConfig } from 'payload'
import { isStaff, publishedOrStaff } from '@/access'
import { slugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { uniqueRootSlug } from '@/hooks/uniqueRootSlug'

/**
 * Editable pages. Some slugs are rendered by dedicated templates that add
 * functionality around the editable content (contact form, treatment directory,
 * article list); every other page uses the standard template.
 */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Pagina', plural: 'Pagine' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'template', '_status', 'updatedAt'],
    group: 'Contenuti',
    preview: (doc) => `/next/preview/?path=${encodeURIComponent(`/${doc.slug}/`)}`,
  },
  versions: { drafts: true, maxPerDoc: 25 },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isStaff },
  fields: [
    { name: 'title', label: 'Titolo (H1)', type: 'text', required: true },
    slugField('title'),
    {
      name: 'template',
      label: 'Modello',
      type: 'select',
      required: true,
      defaultValue: 'standard',
      options: [
        { label: 'Standard', value: 'standard' },
        { label: 'Documento legale', value: 'legal' },
        { label: 'Contatti (slug: contatti-medico-estetico-torino)', value: 'contact' },
        {
          label: 'Elenco trattamenti (slug: trattamenti-medicina-estetica-torino)',
          value: 'treatments-index',
        },
        { label: 'Blog (slug: blog-di-medicina-estetica)', value: 'blog-index' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'legalReviewed',
      label: 'Revisionato da consulente legale',
      type: 'checkbox',
      admin: {
        position: 'sidebar',
        condition: (data) => data?.template === 'legal',
        description: 'Finché non è spuntato, la pagina mostra un avviso "Bozza in revisione".',
      },
    },
    {
      name: 'eyebrow',
      label: 'Occhiello',
      type: 'text',
      admin: { description: 'Breve testo sopra il titolo (facoltativo).' },
    },
    { name: 'intro', label: 'Introduzione', type: 'textarea' },
    { name: 'content', label: 'Contenuto', type: 'richText' },
    {
      name: 'showContactCta',
      label: 'Mostra invito al contatto in fondo',
      type: 'checkbox',
      defaultValue: true,
    },
  ],
  hooks: {
    beforeValidate: [uniqueRootSlug],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
}
