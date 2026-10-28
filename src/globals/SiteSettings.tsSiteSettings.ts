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
