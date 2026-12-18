import type { CollectionConfig } from 'payload'
import { anyone, isStaff } from '@/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

/** General practice FAQs (homepage, contact page). Treatment FAQs live on each treatment. */
export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'Domanda frequente', plural: 'Domande frequenti' },
  admin: {
    useAsTitle: 'question',
    defaultColumns: ['question', 'topic', 'order'],
    group: 'Contenuti',
  },
  defaultSort: 'order',
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  fields: [
    { name: 'question', label: 'Domanda', type: 'text', required: true },
    { name: 'answer', label: 'Risposta', type: 'textarea', required: true },
    {
      name: 'topic',
      label: 'Argomento',
      type: 'select',
      required: true,
      defaultValue: 'generale',
      options: [
        { label: 'Generale (homepage)', value: 'generale' },
        { label: 'Visite e appuntamenti (contatti)', value: 'contatti' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      label: 'Ordine',
      type: 'number',
      defaultValue: 10,
      admin: { position: 'sidebar' },
    },
  ],
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
}
