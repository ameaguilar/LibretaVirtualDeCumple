import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: { useAsTitle: 'name', group: 'Libreta de cumpleaños' },
  access: {
    admin: () => false,
    create: () => true,
    read: ({ req }) => req.user?.collection === 'admins' ? true : req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false,
    update: ({ req }) => req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false,
    delete: ({ req }) => req.user?.collection === 'admins',
  },
  fields: [{ name: 'name', label: 'Nombre', type: 'text', required: true, maxLength: 80 }],
}
