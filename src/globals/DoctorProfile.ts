import type { GlobalConfig } from 'payload'
import { anyone, isStaff } from '@/access'
import { revalidateGlobal } from '@/hooks/revalidate'

export const DoctorProfile: GlobalConfig = {
  slug: 'doctor-profile',
  label: 'Profilo del medico',
  admin: {
    group: 'Impostazioni',
    description:
      'Contenuti della pagina /medico-estetico-torino/. Titoli e qualifiche devono essere verificati dal medico.',
    preview: () => '/next/preview/?path=%2Fmedico-estetico-torino%2F',
  },
  versions: { drafts: true, max: 25 },
  access: { read: anyone, update: isStaff },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Profilo',
          fields: [
            { name: 'name', label: 'Nome', type: 'text', required: true },
            { name: 'headline', label: 'Titolo pagina (H1)', type: 'text', required: true },
            { name: 'role', label: 'Qualifica', type: 'text', required: true },
            {
              name: 'portrait',
              label: 'Ritratto professionale',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Solo fotografie reali del medico (mai immagini generate con IA).',
              },
            },
            {
              name: 'summary',
              label: 'Presentazione breve',
              type: 'textarea',
              required: true,
              admin: { description: 'Usata anche in homepage.' },
            },
            { name: 'bio', label: 'Biografia', type: 'richText' },
            {
              name: 'quote',
              label: 'Citazione',
              type: 'group',
              fields: [
                { name: 'text', label: 'Testo', type: 'text' },
                { name: 'author', label: 'Autore', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Approccio',
          fields: [
            { name: 'approachHeading', label: 'Titolo sezione', type: 'text' },
            {
              name: 'approachPoints',
              label: 'Principi',
              type: 'array',
              fields: [
                { name: 'title', label: 'Titolo', type: 'text', required: true },
                { name: 'text', label: 'Testo', type: 'textarea', required: true },
              ],
            },
            { name: 'firstVisit', label: 'La prima visita', type: 'richText' },
          ],
        },
        {
          label: 'Formazione',
          fields: [
            {
              name: 'credentials',
              label: 'Titoli e formazione',
              type: 'array',
              labels: { singular: 'Titolo', plural: 'Titoli' },
              fields: [
                { name: 'title', label: 'Titolo', type: 'text', required: true },
                { name: 'institution', label: 'Ente / Università', type: 'text' },
                { name: 'period', label: 'Periodo', type: 'text' },
                { name: 'detail', label: 'Dettaglio', type: 'text' },
                {
                  name: 'inProgress',
                  label: 'In corso',
                  type: 'checkbox',
                  admin: {
                    description:
                      'Mostra l’etichetta "in corso" per non presentarlo come titolo già conseguito.',
                  },
                },
              ],
            },
            {
              name: 'experience',
              label: 'Esperienza professionale',
              type: 'array',
              fields: [
                { name: 'role', label: 'Ruolo', type: 'text', required: true },
                { name: 'organisation', label: 'Struttura', type: 'text' },
                { name: 'period', label: 'Periodo', type: 'text' },
              ],
            },
            {
              name: 'verifiedByDoctor',
              label: 'Informazioni verificate dal medico',
              type: 'checkbox',
              admin: {
                description:
                  'Promemoria interno: spuntare dopo la verifica di titoli ed esperienze.',
              },
            },
          ],
        },
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
}
