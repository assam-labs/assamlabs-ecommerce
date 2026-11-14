
import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'

export const SiteFooter: GlobalConfig = {
    slug: 'site-footer',

    access: {
        read: () => true,
        update: adminOnly,
    },

    admin: {
        group: 'Globals',
    },

    fields: [
        {
            type: 'checkbox',
            name: 'showSiteName',
            label: 'Show Site Name',
            defaultValue: true,
        },
        {
            type: 'checkbox',
            name: 'showTagline',
            label: 'Show Site Tagline',
            defaultValue: true,
        },
        {
            type: 'group',
            name: 'brand',
            label: 'Brand Information',
            fields: [
                {
                    name: 'description',
                    type: 'textarea',
                    label: 'Description',
                    admin: {
                        description: 'Short description displayed in the footer.',
                    },
                },
                {
                    name: 'copyrightText',
                    type: 'text',
                    label: 'Copyright Text',
                    defaultValue: '© ##brand. All rights reserved.',
                    admin: {
                        description:
                            'Copyright text displayed at the bottom of the footer. Use ##brand as a placeholder to automatically insert your website name from Site Settings.',
                    },
                },
            ],
        },

        {
            name: 'navGroups',
            type: 'array',
            label: 'Navigation Groups',
            minRows: 0,
            admin: {
                description: 'Organize navigation links under different headings.',
                initCollapsed: false,
            },
            fields: [
                {
                    name: 'heading',
                    type: 'text',
                    required: true,
                    label: 'Group Heading',
                },
                {
                    name: 'links',
                    type: 'relationship',
                    relationTo: 'navigation-links',
                    hasMany: true,
                    required: true,
                    minRows: 1,
                    admin: {
                        allowCreate: false,
                        description: 'Select links from the Navigation Links collection.',
                    },
                },
            ],
        },
    ],
}
