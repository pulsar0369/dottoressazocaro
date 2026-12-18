import type { Field } from 'payload'

/**
 * Healthcare-communication safeguard: clinical content cannot be published until
 * the doctor has marked it as reviewed. Enforced in hooks/requireClinicalReview.ts.
 */
export const clinicalReviewFields: Field[] = [
  {
    name: 'clinicalReview',
    label: 'Revisione clinica',
    type: 'select',
    required: true,
    defaultValue: 'pending',
    options: [
      { label: 'Da revisionare', value: 'pending' },
      { label: 'Approvato dal medico', value: 'approved' },
    ],
    admin: {
      position: 'sidebar',
      description:
        'Il contenuto può essere pubblicato solo dopo l’approvazione del medico (nessuna promessa di risultato, nessuna garanzia, informazioni verificate).',
    },
  },
  {
    name: 'clinicalReviewedAt',
    label: 'Data revisione',
    type: 'date',
    admin: {
      position: 'sidebar',
      date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
    },
  },
  {
    name: 'reviewNotes',
    label: 'Note interne di revisione',
    type: 'textarea',
    admin: {
      position: 'sidebar',
      description:
        'Visibile solo nel pannello. Es. frasi da verificare segnalate durante l’importazione.',
    },
  },
]
