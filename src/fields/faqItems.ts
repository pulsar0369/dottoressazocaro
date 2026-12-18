import type { Field } from 'payload'

export const faqItemsField = (name = 'faqs', label = 'Domande frequenti'): Field => ({
  name,
  label,
  type: 'array',
  labels: { singular: 'Domanda', plural: 'Domande' },
  admin: { initCollapsed: true },
  fields: [
    { name: 'question', label: 'Domanda', type: 'text', required: true },
    { name: 'answer', label: 'Risposta', type: 'textarea', required: true },
  ],
})
