
import type { Block, Field } from 'payload'

const aspectRatioOptions = [
    { label: 'Portrait (9:16)', value: '9:16' },
    { label: 'Landscape (16:9)', value: '16:9' },
    { label: 'Standard (4:3)', value: '4:3' },
    { label: 'Square (1:1)', value: '1:1' },
    { label: 'Slim (3:1)', value: '3:1' },
    { label: 'Wide (21:9)', value: '21:9' },
]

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
            description: 'Choose where the CTA button appears on the banner.',
        },
    },
]

const bannerLayoutFields: Field[] = [
    {
        name: 'aspectRatio',
        type: 'select',
        defaultValue: '2:1',
        options: [
            { label: 'Current Default (2:1)', value: '2:1' },
            ...aspectRatioOptions,
        ],
        admin: {
            description: 'Choose the desktop banner aspect ratio.',
        },
    },
    {
        name: 'widthLayout',
        type: 'select',
        defaultValue: 'container',
        options: [
            { label: 'Default Container', value: 'container' },
            { label: 'Full Width (Edge to Edge)', value: 'full-width' },
        ],
        admin: {
            description:
                'Choose whether the banner stays inside the page container or extends to the full viewport width.',
        },
    },
    {
        name: 'topSpacing',
        type: 'select',
        defaultValue: 'default',
        options: [
            { label: 'Default Spacing', value: 'default' },
            { label: 'No Gap', value: 'none' },
        ],
        admin: {
            description:
                'Remove the space between the header and this banner when No Gap is selected.',
        },
    },
]

const bannerFields: Field[] = [
    ...bannerLayoutFields,
    {
        name: 'image',
        type: 'upload',
        relationTo: 'media',
        required: true,
        admin: {
            description:
                'Desktop banner image. Recommended size depends on the selected aspect ratio. Use high-quality artwork suitable for your chosen layout.',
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
                'Use a separate mobile banner with its own image, aspect ratio, CTA, link, and product markers.',
        },
    },
    {
        name: 'mobile',
        type: 'group',
        admin: {
            condition: (_, siblingData) =>
                Boolean(siblingData?.useMobileBanner),
            description:
                'Mobile-specific banner settings. These are independent from the desktop banner.',
        },
        fields: [
            {
                name: 'aspectRatio',
                type: 'select',
                defaultValue: '4:5',
                options: [
                    { label: 'Current Default (4:5)', value: '4:5' },
                    ...aspectRatioOptions,
                ],
                admin: {
                    description: 'Choose the mobile banner aspect ratio.',
                },
            },
            {
                name: 'image',
                type: 'upload',
                relationTo: 'media',
                required: true,
                admin: {
                    description:
                        'Mobile banner image. Recommended dimensions depend on the selected aspect ratio.',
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
                    'Add multiple banners to create a scrollable promotional carousel. Each banner can have its own layout, CTA, product markers, and mobile version.',
            },
            fields: bannerFields,
        },
    ],
}
