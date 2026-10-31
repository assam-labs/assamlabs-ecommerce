import { adminOnly } from '@/access/adminOnly'
import { checkRole } from '@/access/utilities'
import type { CollectionConfig } from 'payload'


export const NavigationLinks: CollectionConfig = {
  slug: 'navigation-links',
  admin: {
    useAsTitle: 'label',
  },

  access: {
    admin: ({ req: { user } }) => checkRole(['admin'], user),
    create: adminOnly,
    read: () => true,
    update: adminOnly,
    delete: adminOnly,
  },

  fields: [
    {
      name: 'label',
      type: 'text',
      required: true,
    },
    {
      name: 'href',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Example: /about or https://example.com',
      },
    },

    {
      name: 'newTab',
      type: 'checkbox',
      defaultValue: false,
    },

    {
      type: 'group',
      name: 'seoSettings',
      label: 'SEO & Sitemap',
      admin: {
        position: 'sidebar',
      },
      fields: [
        {
          name: 'index',
          type: 'checkbox',
          label: 'Allow Search Engine Indexing',
          defaultValue: true,
          admin: {
            description: 'If disabled, this page will be marked as "noindex".',
          },
        },
        {
          name: 'includeInSitemap',
          type: 'checkbox',
          label: 'Include in Sitemap',
          defaultValue: true,
          admin: {
            description: 'Include this page in sitemap.xml.',
          },
        },
        {
          name: 'changeFrequency',
          type: 'select',
          label: 'Sitemap Change Frequency',
          defaultValue: 'monthly',
          options: [
            { label: 'Always', value: 'always' },
            { label: 'Hourly', value: 'hourly' },
            { label: 'Daily', value: 'daily' },
            { label: 'Weekly', value: 'weekly' },
            { label: 'Monthly', value: 'monthly' },
            { label: 'Yearly', value: 'yearly' },
            { label: 'Never', value: 'never' },
          ],
          admin: {
            description: 'Expected frequency of content updates.',
          },
        },
      ],
    },
  ],
}
