import type { CollectionConfig } from 'payload'
import { isStaff, publishedOrStaff } from '@/access'
import { slugField } from '@/fields/slug'
import { faqItemsField } from '@/fields/faqItems'
import { clinicalReviewFields } from '@/fields/clinicalReview'
import { legacyIdField } from '@/fields/legacy'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { uniqueRootSlug } from '@/hooks/uniqueRootSlug'
import { requireClinicalReview } from '@/hooks/requireClinicalReview'

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'Articolo', plural: 'Articoli' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', 'clinicalReview', '_status'],
    group: 'Contenuti',
    listSearchableFields: ['title', 'slug'],
    preview: (doc) => `/next/preview/?path=${encodeURIComponent(`/${doc.slug}/`)}`,
  },
  defaultSort: '-publishedAt',
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 50 },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isStaff },
  fields: [
    { name: 'title', label: 'Titolo', type: 'text', required: true },
    slugField('title'),
    {
      name: 'publishedAt',
      label: 'Data di pubblicazione',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy' },
      },
    },
    {
      name: 'authorName',
      label: 'Autore',
      type: 'text',
      defaultValue: 'Dott.ssa Gaia Zocaro',
      admin: { position: 'sidebar' },
    },
    ...clinicalReviewFields,
    legacyIdField,
    {
      name: 'excerpt',
      label: 'Estratto',
      type: 'textarea',
      required: true,
      maxLength: 320,
    },
    { name: 'featuredImage', label: 'Immagine in evidenza', type: 'upload', relationTo: 'media' },
    { name: 'content', label: 'Contenuto', type: 'richText', required: true },
    faqItemsField(),
    {
      name: 'relatedTreatments',
      label: 'Trattamenti correlati',
      type: 'relationship',
      relationTo: 'treatments',
      hasMany: true,
    },
  ],
  hooks: {
    beforeValidate: [uniqueRootSlug],
    beforeChange: [requireClinicalReview],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
}
