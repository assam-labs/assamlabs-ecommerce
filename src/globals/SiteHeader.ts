import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'

export const SiteHeader: GlobalConfig = {
    slug: 'site-header',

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
            name: 'primaryNavLimit',
            type: 'number',
            label: 'Primary Navigation Limit',
            defaultValue: 5,
            min: 0,
            admin: {
                description:
                    'Set how many navigation links appear in the main header. Any remaining links will automatically appear in the secondary navigation below it. For example, 5 displays the first five links in the main header.',
            },
        },
        {
            name: 'navItems',
            type: 'relationship',
            relationTo: 'navigation-links',
            hasMany: true,
            label: 'Navigation Links',
            admin: {
                allowCreate: false,
                description:
                    'Select and arrange links from the Navigation Links collection. Their order determines which links appear in the main header and which move to the secondary navigation.',
            },
        },
    ],
}