import { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'

export const VariantOptionsCollection: CollectionOverride = ({ defaultCollection }) => ({
    ...defaultCollection,
    fields: [
        ...defaultCollection.fields,
        {
            name: 'colorCode',
            type: 'text',
            label: 'Hex Color Code',
            admin: {
                description: 'Use if the parent Variant Type is set to "Color Swatch" (e.g., #6B5B53).',
            },
        },
        {
            name: 'iconMedia',
            type: 'upload',
            relationTo: 'media',
            label: 'Icon Media',
            admin: {
                description: 'Use if the parent Variant Type is set to "Icon".',
            },
        },
        {
            name: 'thumbnailMedia',
            type: 'upload',
            relationTo: 'media',
            label: 'Thumbnail Media',
            admin: {
                description: 'Use if the parent Variant Type is set to "Thumbnail Image".',
            },
        },
    ],
})