import type { CollectionConfig } from 'payload'
import { anyone, isStaff } from '@/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Immagine', plural: 'Media' },
  admin: { group: 'Contenuti', defaultColumns: ['filename', 'alt', 'credit', 'updatedAt'] },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  folders: true,
  fields: [
    {
      name: 'alt',
      label: 'Testo alternativo (alt)',
      type: 'text',
      required: true,
      admin: {
        description:
          'Descrive l’immagine per chi non la vede (accessibilità e SEO). Es. "La Dott.ssa Zocaro nello studio di Torino".',
      },
    },
    { name: 'caption', label: 'Didascalia', type: 'text' },
    {
      name: 'credit',
      label: 'Fonte / licenza',
      type: 'text',
      admin: {
        description:
          'Obbligatorio per immagini non scattate dallo studio: autore, licenza o fornitore. Non usare foto di pazienti senza consenso scritto.',
      },
    },
    {
      name: 'isAIGenerated',
      label: 'Immagine generata con IA',
      type: 'checkbox',
      admin: {
        description:
          'Le immagini IA non devono mai raffigurare il medico, lo studio o pazienti reali.',
      },
    },
  ],
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 480, height: 360, position: 'centre' },
      { name: 'card', width: 960, height: 720, position: 'centre' },
      { name: 'hero', width: 1920, height: undefined },
    ],
    formatOptions: { format: 'webp', options: { quality: 82 } },
    resizeOptions: { width: 2400, withoutEnlargement: true },
  },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
}
