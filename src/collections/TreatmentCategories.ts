import type { CollectionConfig } from 'payload'
import { isStaff, publishedOrStaff } from '@/access'
import { slugField } from '@/fields/slug'
import { faqItemsField } from '@/fields/faqItems'
import { legacyIdField } from '@/fields/legacy'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { uniqueRootSlug } from '@/hooks/uniqueRootSlug'
import { categoryPath } from '@/lib/utilities/paths'

export const TreatmentCategories: CollectionConfig = {
  slug: 'treatment-categories',
  labels: { singular: 'Categoria di trattamento', plural: 'Categorie di trattamento' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'urlPlacement', 'order', '_status'],
    group: 'Trattamenti',
    preview: (doc) => `/next/preview/?path=${encodeURIComponent(categoryPath(doc as never))}`,
  },
  defaultSort: 'order',
  versions: { drafts: true, maxPerDoc: 25 },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isStaff },
  fields: [
    { name: 'name', label: 'Nome categoria', type: 'text', required: true },
    slugField('name'),
    {
      name: 'urlPlacement',
      label: 'Posizione URL',
      type: 'select',
      required: true,
      defaultValue: 'nested',
      options: [
        { label: '/trattamenti-medicina-estetica-torino/{slug}/', value: 'nested' },
        { label: '/{slug}/ (radice del sito)', value: 'root' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Criolipolisi e Terapia del dolore sono già indicizzate alla radice: mantenere "radice" per non perdere posizionamento.',
      },
    },
    {
      name: 'order',
      label: 'Ordine di visualizzazione',
      type: 'number',
      defaultValue: 10,
      admin: { position: 'sidebar' },
    },
    {
      name: 'showInNavigation',
      label: 'Mostra nel menu Trattamenti',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'shortDescription',
      label: 'Descrizione breve',
      type: 'textarea',
      required: true,
      maxLength: 320,
      admin: { description: 'Usata nelle schede e nel menu. 1–2 frasi.' },
    },
    { name: 'image', label: 'Immagine', type: 'upload', relationTo: 'media' },
    {
      name: 'intro',
      label: 'Testo introduttivo della pagina',
      type: 'richText',
    },
    faqItemsField(),
    legacyIdField,
  ],
  hooks: {
    beforeValidate: [uniqueRootSlug],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
}
