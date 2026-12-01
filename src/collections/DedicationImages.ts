import type { CollectionConfig } from 'payload'

export const DedicationImages: CollectionConfig = {
  slug: 'dedication-images',
  labels: { singular: 'Imagen de dedicatoria', plural: 'Imágenes de dedicatorias' },
  admin: { useAsTitle: 'originalName', group: 'Libreta de cumpleaños' },
  upload: {
    mimeTypes: ['image/jpeg'],
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, no-store')
      return headers
    },
  },
  access: {
    create: ({ req }) => req.user?.collection === 'users',
    read: async ({ req }) => {
      if (req.user?.collection === 'admins') return true
      const user = req.user?.collection === 'users' ? req.user : await (await import('../lib/app-auth')).appAuth.currentUser()
      return user ? { owner: { equals: user.id } } : false
    },
    update: () => false,
    delete: ({ req }) => req.user?.collection === 'admins',
  },
  hooks: {
    beforeChange: [({ data, req, operation }) => {
      if (operation === 'create') {
        if (req.user?.collection !== 'users') throw new Error('Inicia sesión para adjuntar una imagen.')
        data.owner = req.user.id
      }
      return data
    }],
  },
  fields: [
    { name: 'originalName', label: 'Nombre original completo', type: 'textarea', required: true },
    { name: 'alt', type: 'text', label: 'Descripción de la imagen' },
    { name: 'owner', type: 'relationship', relationTo: 'users', required: true, access: { create: () => false, update: () => false } },
  ],
}
