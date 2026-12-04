
import type { CollectionConfig } from 'payload'
import slugify from 'slugify'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { adminOnly } from '@/access/adminOnly'

export const Media: CollectionConfig = {
  admin: {
    group: 'Content',
  },
  slug: 'media',
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: () => true,
    update: adminOnly,
  },
  hooks: {
    beforeOperation: [
      ({ operation, req }) => {
        if (
          (operation === 'create' || operation === 'update') &&
          req.file?.name
        ) {
          const originalName = req.file.name
          const extension = originalName.split('.').pop() || ''
          const filename = originalName.replace(/\.[^/.]+$/, '')

          const slugifiedFilename = slugify(filename, {
            lower: true,
            strict: true,
            trim: true,
          })

          if (slugifiedFilename) {
            req.file.name = `${slugifiedFilename}.${extension.toLowerCase()}`
          }
        }
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'caption',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  upload: {
    disableLocalStorage: true,
  },
}
