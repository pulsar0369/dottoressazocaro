import type { CollectionConfig } from 'payload'
import { isStaff, publishedOrStaff } from '@/access'
import { slugField } from '@/fields/slug'
import { faqItemsField } from '@/fields/faqItems'
import { clinicalReviewFields } from '@/fields/clinicalReview'
import { legacyIdField } from '@/fields/legacy'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { uniqueRootSlug } from '@/hooks/uniqueRootSlug'
import { requireClinicalReview } from '@/hooks/requireClinicalReview'

export const Treatments: CollectionConfig = {
  slug: 'treatments',
  labels: { singular: 'Trattamento', plural: 'Trattamenti' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'clinicalReview', '_status', 'updatedAt'],
    group: 'Trattamenti',
    listSearchableFields: ['title', 'slug'],
    preview: (doc) => `/next/preview/?path=${encodeURIComponent(`/${doc.slug}/`)}`,
  },
  defaultSort: 'title',
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 50 },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isStaff },
  fields: [
    { name: 'title', label: 'Nome del trattamento', type: 'text', required: true },
    slugField('title'),
    {
      name: 'category',
      label: 'Categoria',
      type: 'relationship',
      relationTo: 'treatment-categories',
      required: true,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      label: 'In evidenza in homepage',
      type: 'checkbox',
      admin: { position: 'sidebar' },
    },
    ...clinicalReviewFields,
    legacyIdField,
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contenuto',
          fields: [
            {
              name: 'excerpt',
              label: 'Descrizione breve',
              type: 'textarea',
              required: true,
              maxLength: 320,
              admin: {
                description:
                  'Mostrata nelle schede dei trattamenti. 1–2 frasi, senza promesse di risultato.',
              },
            },
            {
              name: 'featuredImage',
              label: 'Immagine principale',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'body',
              label: 'Descrizione principale',
              type: 'richText',
              admin: { description: 'Introduzione e spiegazione del trattamento.' },
            },
            {
              name: 'sections',
              label: 'Sezioni',
              type: 'array',
              labels: { singular: 'Sezione', plural: 'Sezioni' },
              admin: {
                initCollapsed: true,
                description:
                  'Sezioni consigliate: "In cosa consiste", "A chi è indicato" (solo se approvato dal medico), "Come si svolge", "Dopo il trattamento".',
              },
              fields: [
                { name: 'heading', label: 'Titolo sezione', type: 'text', required: true },
                { name: 'content', label: 'Contenuto', type: 'richText', required: true },
              ],
            },
            {
              name: 'gallery',
              label: 'Immagini aggiuntive',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
            },
          ],
        },
        {
          label: 'FAQ e correlati',
          fields: [
            faqItemsField(),
            {
              name: 'relatedTreatments',
              label: 'Trattamenti correlati',
              type: 'relationship',
              relationTo: 'treatments',
              hasMany: true,
              filterOptions: ({ id }) => ({ id: { not_equals: id } }),
            },
          ],
        },
      ],
    },
    {
      name: 'canonicalUrl',
      label: 'URL canonico (opzionale)',
      type: 'text',
      admin: {
        position: 'sidebar',
        description:
          'Solo se questa pagina duplica un’altra pagina. Lasciare vuoto nella maggior parte dei casi.',
      },
    },
  ],
  hooks: {
    beforeValidate: [uniqueRootSlug],
    beforeChange: [requireClinicalReview],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
}
