import type { Field } from 'payload'

/** Original WordPress ID, used to keep the import script idempotent. */
export const legacyIdField: Field = {
  name: 'legacyWordPressId',
  label: 'ID WordPress originale',
  type: 'number',
  index: true,
  admin: {
    position: 'sidebar',
    readOnly: true,
    condition: (data) => Boolean(data?.legacyWordPressId),
  },
}
