import type { Block, Field } from 'payload'

const markerFields: Field[] = [
    {
        name: 'product',
        type: 'relationship',
        relationTo: 'products',
        required: true,
        admin: {
            description: 'Select the product shown by this marker.',
        },
    },
    {
        name: 'x',
        type: 'number',
        required: true,
        min: 0,
        max: 100,
        admin: {
            description:
                'Horizontal position from the left edge. Use 0–100%, where 50% is the center.',
        },
    },
    {
        name: 'y',
        type: 'number',
        required: true,
        min: 0,
        max: 100,
        admin: {
            description:
                'Vertical position from the top edge. Use 0–100%, where 50% is the center.',
        },
    },
]

const ctaFields: Field[] = [
    {
        name: 'label',
        type: 'text',
        required: true,
        defaultValue: 'Shop Now',
        admin: {
            description: 'Text displayed inside the CTA button.',
        },
    },
    {
        name: 'link',
        type: 'text',
        required: true,
        admin: {
            description:
                'URL opened when the CTA button is clicked. Example: /shop or /products/product-slug',
        },
    },
    {
        name: 'position',
        type: 'select',
        defaultValue: 'center',
        options: [
            { label: 'Top Left', value: 'top-left' },
            { label: 'Top Center', value: 'top-center' },
            { label: 'Top Right', value: 'top-right' },
            { label: 'Center Left', value: 'center-left' },
            { label: 'Center', value: 'center' },
            { label: 'Center Right', value: 'center-right' },
            { label: 'Bottom Left', value: 'bottom-left' },
            { label: 'Bottom Center', value: 'bottom-center' },
            { label: 'Bottom Right', value: 'bottom-right' },
        ],
        admin: {
            description:
                'Choose where the CTA button appears on the banner.',
        },
    },
]

const bannerFields: Field[] = [
    {
        name: 'image',
        type: 'upload',
        relationTo: 'media',
        required: true,
        admin: {
            description:
                'Desktop banner image. Recommended size: 2400 × 1200 px (2:1 aspect ratio). Use high-quality artwork suitable for full-width displays.',
        },
    },
    {
        name: 'enableCTA',
        type: 'checkbox',
        defaultValue: false,
        admin: {
            description:
                'Show a CTA button over the banner. When enabled, only the CTA is clickable; the entire banner will not be clickable.',
        },
    },
    {
        name: 'cta',
        type: 'group',
        admin: {
            condition: (_, siblingData) => Boolean(siblingData?.enableCTA),
            description: 'Configure the CTA button displayed over the banner.',
        },
        fields: ctaFields,
    },
    {
        name: 'enableProductMarkers',
        type: 'checkbox',
        defaultValue: false,
        admin: {
            description:
                'Enable interactive product markers over the banner. Each marker can point to a different product.',
        },
    },
    {
        name: 'markers',
        type: 'array',
        admin: {
            condition: (_, siblingData) =>
                Boolean(siblingData?.enableProductMarkers),
            description:
                'Add product markers and position them using percentages relative to the banner.',
        },
        fields: markerFields,
    },
    {
        name: 'link',
        type: 'text',
        admin: {
            condition: (_, siblingData) => !Boolean(siblingData?.enableCTA),
            description:
                'Optional URL for the entire banner. This is available only when the CTA is disabled. Example: /shop or /collections/orchids',
        },
    },
    {
        name: 'useMobileBanner',
        type: 'checkbox',
        defaultValue: false,
        admin: {
            description:
                'Use a separate mobile banner with its own image, CTA, link, and product markers.',
        },
    },
    {
        name: 'mobile',
        type: 'group',
        admin: {
            condition: (_, siblingData) =>
                Boolean(siblingData?.useMobileBanner),
            description:
                'Mobile-specific banner settings. These are completely independent from the desktop banner.',
        },
        fields: [
            {
                name: 'image',
                type: 'upload',
                relationTo: 'media',
                required: true,
                admin: {
                    description:
                        'Mobile banner image. Recommended size: 1600 × 2000 px (4:5 aspect ratio). Design important content within the central safe area.',
                },
            },
            {
                name: 'enableCTA',
                type: 'checkbox',
                defaultValue: false,
                admin: {
                    description:
                        'Show a CTA button over the mobile banner. When enabled, only the CTA is clickable; the entire banner will not be clickable.',
                },
            },
            {
                name: 'cta',
                type: 'group',
                admin: {
                    condition: (_, siblingData) =>
                        Boolean(siblingData?.enableCTA),
                    description:
                        'Configure the CTA button specifically for the mobile banner.',
                },
                fields: ctaFields,
            },
            {
                name: 'enableProductMarkers',
                type: 'checkbox',
                defaultValue: false,
                admin: {
                    description:
                        'Enable product markers specifically for the mobile banner. Mobile markers can use different products and positions from desktop.',
                },
            },
            {
                name: 'markers',
                type: 'array',
                admin: {
                    condition: (_, siblingData) =>
                        Boolean(siblingData?.enableProductMarkers),
                    description:
                        'Add and position mobile product markers independently from the desktop banner.',
                },
                fields: markerFields,
            },
            {
                name: 'link',
                type: 'text',
                admin: {
                    condition: (_, siblingData) =>
                        !Boolean(siblingData?.enableCTA),
                    description:
                        'Optional URL for the entire mobile banner. Available only when the mobile CTA is disabled.',
                },
            },
        ],
    },
]

export const HeroBannersBlock: Block = {
    slug: 'heroBanners',
    labels: {
        singular: 'Hero Banner',
        plural: 'Hero Banners',
    },
    fields: [
        {
            name: 'banners',
            type: 'array',
            minRows: 1,
            admin: {
                description:
                    'Add multiple banners to create a scrollable promotional carousel. Each banner can have its own CTA, product markers, and mobile version.',
            },
            fields: bannerFields,
        },
    ],
}