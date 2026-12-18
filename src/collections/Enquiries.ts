import type { CollectionConfig } from 'payload'
import { isAdmin } from '@/access'

/**
 * Contact-form enquiries. Personal data: visible to administrators only, never
 * exposed publicly, created only by the server action (overrideAccess).
 * Purged automatically after the retention period set in Impostazioni sito.
 */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Richiesta di contatto', plural: 'Richieste di contatto' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'treatmentInterest', 'status', 'createdAt'],
    group: 'Amministrazione',
    description:
      'Richieste inviate dal modulo contatti. Contengono dati personali: non esportare né condividere fuori dallo studio.',
  },
  defaultSort: '-createdAt',
  access: {
    create: () => false,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', label: 'Nome', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'email', label: 'Email', type: 'email', required: true, admin: { readOnly: true } },
    { name: 'phone', label: 'Telefono', type: 'text', admin: { readOnly: true } },
    {
      name: 'treatmentInterest',
      label: 'Argomento / trattamento',
      type: 'text',
      admin: { readOnly: true },
    },
    {
      name: 'message',
      label: 'Messaggio',
      type: 'textarea',
      required: true,
      admin: { readOnly: true },
    },
    {
      name: 'privacyAcceptedAt',
      label: 'Presa visione informativa privacy',
      type: 'date',
      required: true,
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    { name: 'sourcePath', label: 'Pagina di invio', type: 'text', admin: { readOnly: true } },
    {
      name: 'clientHash',
      type: 'text',
      index: true,
      admin: { hidden: true },
      // Salted hash of the IP, used only for rate limiting. The raw IP is never stored.
    },
    {
      name: 'status',
      label: 'Stato',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'Nuova', value: 'new' },
        { label: 'In gestione', value: 'in-progress' },
        { label: 'Evasa', value: 'handled' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'notificationSent',
      label: 'Email di notifica inviata',
      type: 'checkbox',
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'internalNotes', label: 'Note interne', type: 'textarea' },
  ],
}
