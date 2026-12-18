import type { GlobalConfig } from 'payload'
import { anyone, isStaff } from '@/access'
import { revalidateGlobal } from '@/hooks/revalidate'

const internalPath = (value: unknown) =>
  typeof value === 'string' && (/^\/[a-z0-9\-/]*$/.test(value) || /^https?:\/\//.test(value))
    ? true
    : 'Inserisci un percorso interno (es. /medico-estetico-torino/) o un URL completo.'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Impostazioni sito',
  admin: { group: 'Impostazioni' },
  access: { read: anyone, update: isStaff },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Studio',
          fields: [
            { name: 'practiceName', label: 'Nome dello studio', type: 'text', required: true },
            { name: 'doctorName', label: 'Nome del medico', type: 'text', required: true },
            {
              name: 'professionalTitle',
              label: 'Qualifica professionale',
              type: 'text',
              required: true,
              admin: {
                description:
                  'Es. "Medico Chirurgo Specialista in Anestesia e Rianimazione". Deve essere verificata.',
              },
            },
            { name: 'logo', label: 'Logo', type: 'upload', relationTo: 'media' },
            { name: 'vatNumber', label: 'Partita IVA', type: 'text' },
            {
              name: 'medicalRegistration',
              label: 'Iscrizione Ordine dei Medici',
              type: 'text',
              admin: {
                description:
                  'Es. "Iscritta all’Ordine dei Medici Chirurghi e Odontoiatri di Torino n. …". Mostrata nel footer.',
              },
            },
          ],
        },
        {
          label: 'Contatti',
          fields: [
            {
              name: 'phone',
              label: 'Telefono (formato internazionale)',
              type: 'text',
              required: true,
              admin: { description: 'Es. +393383304716. Usato per il link "Chiama".' },
              validate: (v: unknown) =>
                typeof v === 'string' && /^\+\d{8,15}$/.test(v)
                  ? true
                  : 'Formato: +39 seguito dal numero, senza spazi.',
            },
            {
              name: 'phoneDisplay',
              label: 'Telefono (come mostrato)',
              type: 'text',
              required: true,
            },
            {
              name: 'whatsapp',
              label: 'Numero WhatsApp (formato internazionale)',
              type: 'text',
              admin: { description: 'Lasciare vuoto per nascondere i pulsanti WhatsApp.' },
              validate: (v: unknown) =>
                !v || (typeof v === 'string' && /^\+\d{8,15}$/.test(v))
                  ? true
                  : 'Formato: +39 seguito dal numero.',
            },
            { name: 'email', label: 'Email pubblica', type: 'email' },
            {
              name: 'address',
              label: 'Indirizzo',
              type: 'group',
              fields: [
                { name: 'street', label: 'Via e numero civico', type: 'text', required: true },
                { name: 'postalCode', label: 'CAP', type: 'text', required: true },
                { name: 'city', label: 'Città', type: 'text', required: true },
                { name: 'province', label: 'Provincia (sigla)', type: 'text' },
                { name: 'region', label: 'Regione', type: 'text' },
                { name: 'country', label: 'Paese (codice)', type: 'text', defaultValue: 'IT' },
              ],
            },
            {
              name: 'geo',
              label: 'Coordinate (facoltative, per Google)',
              type: 'group',
              admin: { description: 'Inserire solo coordinate verificate (es. da Google Maps).' },
              fields: [
                { name: 'latitude', label: 'Latitudine', type: 'number' },
                { name: 'longitude', label: 'Longitudine', type: 'number' },
              ],
            },
            { name: 'mapsUrl', label: 'Link Google Maps', type: 'text' },
            {
              name: 'availabilityNote',
              label: 'Nota sugli orari',
              type: 'text',
              defaultValue: 'Si riceve su appuntamento',
            },
            {
              name: 'openingHours',
              label: 'Orari (solo se verificati)',
              type: 'array',
              labels: { singular: 'Fascia oraria', plural: 'Orari' },
              fields: [
                {
                  name: 'days',
                  label: 'Giorni',
                  type: 'text',
                  required: true,
                  admin: { description: 'Es. "Lunedì – Venerdì"' },
                },
                {
                  name: 'hours',
                  label: 'Orario',
                  type: 'text',
                  required: true,
                  admin: { description: 'Es. "9:00 – 19:00"' },
                },
              ],
            },
          ],
        },
        {
          label: 'Social',
          fields: [
            {
              name: 'socialLinks',
              label: 'Profili social',
              type: 'array',
              fields: [
                {
                  name: 'platform',
                  label: 'Piattaforma',
                  type: 'select',
                  required: true,
                  options: ['instagram', 'facebook', 'youtube', 'tiktok', 'linkedin'].map((p) => ({
                    label: p.charAt(0).toUpperCase() + p.slice(1),
                    value: p,
                  })),
                },
                { name: 'url', label: 'URL', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Navigazione',
          fields: [
            {
              name: 'navigation',
              label: 'Menu principale',
              type: 'array',
              admin: {
                description:
                  'Il sottomenu "Trattamenti" è generato automaticamente dalle categorie. Inserire percorsi interni con barra finale.',
              },
              fields: [
                { name: 'label', label: 'Etichetta', type: 'text', required: true },
                {
                  name: 'href',
                  label: 'Percorso',
                  type: 'text',
                  required: true,
                  validate: internalPath,
                },
                {
                  name: 'showTreatmentsMenu',
                  label: 'Apri il sottomenu delle categorie di trattamento',
                  type: 'checkbox',
                },
              ],
            },
            {
              name: 'primaryCta',
              label: 'Pulsante principale',
              type: 'group',
              fields: [
                {
                  name: 'label',
                  label: 'Etichetta',
                  type: 'text',
                  defaultValue: 'Prenota una visita',
                },
                {
                  name: 'href',
                  label: 'Percorso',
                  type: 'text',
                  defaultValue: '/contatti-medico-estetico-torino/',
                  validate: internalPath,
                },
              ],
            },
          ],
        },
        {
          label: 'Footer',
          fields: [
            { name: 'footerText', label: 'Testo breve nel footer', type: 'textarea' },
            {
              name: 'legalLinks',
              label: 'Link legali',
              type: 'array',
              fields: [
                { name: 'label', label: 'Etichetta', type: 'text', required: true },
                {
                  name: 'href',
                  label: 'Percorso',
                  type: 'text',
                  required: true,
                  validate: internalPath,
                },
              ],
            },
            {
              name: 'medicalDisclaimer',
              label: 'Avvertenza sanitaria',
              type: 'textarea',
              admin: { description: 'Mostrata in fondo a pagine di trattamento e articoli.' },
            },
          ],
        },
        {
          label: 'SEO predefinita',
          fields: [
            {
              name: 'titleSuffix',
              label: 'Suffisso titoli',
              type: 'text',
              defaultValue: 'Dott.ssa Gaia Zocaro',
            },
            {
              name: 'defaultDescription',
              label: 'Meta description predefinita',
              type: 'textarea',
              maxLength: 170,
            },
            {
              name: 'defaultOgImage',
              label: 'Immagine di condivisione predefinita',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'serviceArea',
              label: 'Area servita',
              type: 'text',
              defaultValue: 'Torino',
              admin: { description: 'Usata nei dati strutturati (areaServed).' },
            },
          ],
        },
        {
          label: 'Richieste',
          fields: [
            {
              name: 'enquiryNotificationEmail',
              label: 'Email che riceve le notifiche',
              type: 'email',
              access: {
                read: ({ req }) => Boolean(req.user),
                update: ({ req }) => Boolean(req.user),
              },
              admin: { description: 'Se vuota, le richieste vengono solo salvate nel pannello.' },
            },
            {
              name: 'enquiryRetentionDays',
              label: 'Conservazione richieste (giorni)',
              type: 'number',
              defaultValue: 365,
              min: 30,
              access: { read: ({ req }) => Boolean(req.user) },
              admin: {
                description:
                  'Le richieste più vecchie vengono eliminate automaticamente. Da confermare con il consulente privacy.',
              },
            },
          ],
        },
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
}
