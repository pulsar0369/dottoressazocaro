import type { CollectionConfig } from 'payload'
import { hasRole, isAdmin, isAdminField, isAdminOrSelf } from '@/access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utente', plural: 'Utenti' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'roles'],
    group: 'Amministrazione',
  },
  auth: {
    tokenExpiration: 60 * 60 * 8, // 8 hours
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000, // 15 minutes
    cookies: { sameSite: 'Strict', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    // First user can always be created through /admin; afterwards admins only.
    create: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
    admin: ({ req: { user } }) => hasRole(user, 'admin', 'editor'),
  },
  fields: [
    { name: 'name', label: 'Nome', type: 'text' },
    {
      name: 'roles',
      label: 'Ruoli',
      type: 'select',
      hasMany: true,
      required: true,
      saveToJWT: true,
      defaultValue: ['editor'],
      options: [
        { label: 'Amministratore', value: 'admin' },
        { label: 'Redattore contenuti', value: 'editor' },
      ],
      access: { update: isAdminField, create: isAdminField },
      admin: {
        description:
          'Amministratore: accesso completo, incluse le richieste di contatto. Redattore: solo contenuti del sito.',
      },
    },
  ],
  hooks: {
    beforeChange: [
      // The very first account created via /admin becomes an administrator.
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({
            collection: 'users',
            overrideAccess: true,
          })
          if (totalDocs === 0) data.roles = ['admin']
        }
        return data
      },
    ],
  },
}
