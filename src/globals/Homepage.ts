import type { GlobalConfig } from 'payload'
import { anyone, isStaff } from '@/access'
import { revalidateGlobal } from '@/hooks/revalidate'

const ctaGroup = (name: string, label: string, defaults: { label: string; href: string }) => ({
  name,
  label,
  type: 'group' as const,
  fields: [
    { name: 'label', label: 'Etichetta', type: 'text' as const, defaultValue: defaults.label },
    { name: 'href', label: 'Percorso', type: 'text' as const, defaultValue: defaults.href },
  ],
})

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Homepage',
  admin: { group: 'Contenuti', preview: () => '/next/preview/?path=%2F' },
  versions: { drafts: true, max: 25 },
  access: { read: anyone, update: isStaff },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Apertura',
          fields: [
            {
              name: 'hero',
              type: 'group',
              label: 'Sezione di apertura',
              fields: [
                { name: 'eyebrow', label: 'Occhiello', type: 'text' },
                { name: 'heading', label: 'Titolo (H1)', type: 'text', required: true },
                { name: 'subheading', label: 'Sottotitolo', type: 'textarea', required: true },
                { name: 'image', label: 'Immagine', type: 'upload', relationTo: 'media' },
                ctaGroup('primaryCta', 'Pulsante principale', {
                  label: 'Richiedi una visita',
                  href: '/contatti-medico-estetico-torino/',
                }),
                ctaGroup('secondaryCta', 'Pulsante secondario', {
                  label: 'Scopri i trattamenti',
                  href: '/trattamenti-medicina-estetica-torino/',
                }),
                {
                  name: 'highlights',
                  label: 'Punti chiave',
                  type: 'array',
                  maxRows: 3,
                  fields: [{ name: 'text', label: 'Testo', type: 'text', required: true }],
                },
              ],
            },
          ],
        },
        {
          label: 'Studio e approccio',
          fields: [
            {
              name: 'intro',
              type: 'group',
              label: 'Lo studio',
              fields: [
                { name: 'eyebrow', label: 'Occhiello', type: 'text' },
                { name: 'heading', label: 'Titolo', type: 'text' },
                { name: 'body', label: 'Testo', type: 'textarea' },
              ],
            },
            {
              name: 'approach',
              type: 'group',
              label: 'Approccio',
              fields: [
                { name: 'eyebrow', label: 'Occhiello', type: 'text' },
                { name: 'heading', label: 'Titolo', type: 'text' },
                {
                  name: 'steps',
                  label: 'Passaggi',
                  type: 'array',
                  fields: [
                    { name: 'title', label: 'Titolo', type: 'text', required: true },
                    { name: 'text', label: 'Testo', type: 'textarea', required: true },
                  ],
                },
              ],
            },
            {
              name: 'trust',
              type: 'group',
              label: 'Perché sceglierci',
              fields: [
                { name: 'heading', label: 'Titolo', type: 'text' },
                {
                  name: 'items',
                  label: 'Elementi',
                  type: 'array',
                  fields: [
                    { name: 'title', label: 'Titolo', type: 'text', required: true },
                    { name: 'text', label: 'Testo', type: 'textarea', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Trattamenti e FAQ',
          fields: [
            {
              name: 'featuredCategories',
              label: 'Categorie in evidenza',
              type: 'relationship',
              relationTo: 'treatment-categories',
              hasMany: true,
              admin: { description: 'Se vuoto, vengono mostrate tutte le categorie in ordine.' },
            },
            {
              name: 'featuredTreatments',
              label: 'Trattamenti in evidenza',
              type: 'relationship',
              relationTo: 'treatments',
              hasMany: true,
              admin: {
                description: 'Se vuoto, vengono usati i trattamenti segnati "In evidenza".',
              },
            },
            {
              name: 'faqs',
              label: 'Domande frequenti',
              type: 'relationship',
              relationTo: 'faqs',
              hasMany: true,
            },
          ],
        },
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
}
