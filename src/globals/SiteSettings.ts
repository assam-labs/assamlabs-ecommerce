import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
    slug: 'site-settings',
    label: 'Site Settings',

    admin: {
        group: 'Settings',
    },

    access: {
        read: () => true,
    },

    fields: [
        {
            name: 'logo',
            type: 'upload',
            relationTo: 'media',
            label: 'Site Logo',
            admin: {
                description: 'Recommended resolution: 512 × 512 px. Use a square image with a transparent background (PNG or SVG).',
            },
        },
        {
            name: 'defaultPickupAddress',
            type: 'relationship',
            relationTo: 'pickupAddresses',
            required: true,
            label: 'Default Pickup Address',
            admin: {
                description:
                    'Select the default address used as the shipment origin when a product has no specific pickup address.',
            },
        },
    ],
}