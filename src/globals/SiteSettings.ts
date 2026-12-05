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
            name: 'siteName',
            type: 'text',
            label: 'Site Name',
            defaultValue: 'Site Name',
            admin: {
                description: 'The name of your store or website.',
            },
        },
        {
            name: 'tagline',
            type: 'text',
            label: 'Site Tagline',
            defaultValue: 'Site Tagline',
            admin: {
                description: 'A short phrase describing your store or website.',
            },
        },
        {
            name: 'favicon',
            type: 'upload',
            relationTo: 'media',
            label: 'Favicon',
            admin: {
                description:
                    'Recommended size: 48 × 48 px or larger (square). Use PNG, ICO, or SVG format. PNG is recommended for best browser compatibility.',
            },
        },
        {
            name: 'logo',
            type: 'upload',
            relationTo: 'media',
            label: 'Site Logo',
            admin: {
                description:
                    'Recommended resolution: 512 × 512 px. Use a square image with a transparent background (PNG or SVG).',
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
        {
            type: 'group',
            name: 'shipping',
            label: 'Shipping Settings',
            fields: [
                {
                    name: 'freeShippingThreshold',
                    type: 'number',
                    label: 'Free Shipping Above (₹)',
                    defaultValue: 0,
                    min: 0,
                    admin: {
                        description:
                            'Orders with a cart subtotal equal to or above this amount qualify for free shipping. Set to 0 to disable free shipping.',
                    },
                },
                {
                    name: 'enableFixedRate',
                    type: 'checkbox',
                    label: 'Use Fixed Shipping Rate',
                    defaultValue: false,
                    admin: {
                        description:
                            'When enabled, use a fixed shipping charge instead of calculating live courier rates through Shiprocket.',
                    },
                },
                {
                    name: 'fixedRate',
                    type: 'number',
                    label: 'Fixed Shipping Rate (₹)',
                    min: 0,
                    admin: {
                        condition: (_, siblingData) => siblingData?.enableFixedRate === true,
                        description:
                            'The shipping amount charged for each eligible order. Set to 0 for free shipping.',
                    },
                },
            ],
        },
        {
            type: 'group',
            name: 'payment',
            label: 'Payment Settings',
            fields: [
                {
                    name: 'displayName',
                    type: 'text',
                    label: 'Payment Display Name',
                    required: true,
                    defaultValue: 'My Store',
                    admin: {
                        description:
                            'The store name displayed in the Razorpay checkout window.',
                    },
                },
                {
                    name: 'description',
                    type: 'text',
                    label: 'Payment Description',
                    defaultValue: 'Order payment',
                    admin: {
                        description:
                            'A short description displayed below the store name in Razorpay checkout.',
                    },
                },
            ],
        },
    ],
}