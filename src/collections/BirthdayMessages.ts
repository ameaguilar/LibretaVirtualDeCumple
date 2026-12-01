import type { CollectionConfig } from 'payload'

export const BirthdayMessages: CollectionConfig = {
  slug: 'birthday-messages',
  labels: { singular: 'Dedicatoria', plural: 'Dedicatorias' },
  admin: { useAsTitle: 'message', group: 'Libreta de cumpleaños' },
  access: {
    create: ({ req }) => req.user?.collection === 'users',
    read: ({ req }) => req.user?.collection === 'admins' ? true : req.user?.collection === 'users' ? { author: { equals: req.user.id } } : false,
    update: () => false,
    delete: ({ req }) => req.user?.collection === 'admins',
  },
  hooks: {
    beforeChange: [async ({ data, req, operation }) => {
      if (operation === 'create') {
        if (req.user?.collection !== 'users') throw new Error('Inicia sesión para escribir.')
        data.author = req.user.id
        if (data.image) {
          const image = await req.payload.findByID({ collection: 'dedication-images', id: typeof data.image === 'object' ? data.image.id : data.image, user: req.user, overrideAccess: false, req, depth: 0 })
          const owner = typeof image.owner === 'object' ? image.owner.id : image.owner
          if (owner !== req.user.id) throw new Error('Esta imagen no te pertenece.')
        }
      }
      return data
    }],
  },
  fields: [
    { name: 'message', label: 'Mensaje', type: 'textarea', required: true, minLength: 5, maxLength: 2000 },
    { name: 'image', label: 'Imagen adjunta', type: 'upload', relationTo: 'dedication-images' },
    { name: 'author', label: 'Autor', type: 'relationship', relationTo: 'users', required: true, access: { create: () => false, update: () => false } },
  ],
}
