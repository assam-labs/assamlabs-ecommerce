import { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'

export const VariantTypesCollection: CollectionOverride = ({ defaultCollection }) => ({
    ...defaultCollection,
    fields: [
        ...defaultCollection.fields,
        {
            name: 'uiStyle',
            type: 'select',
            defaultValue: 'text',
            options: [
                { label: 'Text Button', value: 'text' },
                { label: 'Color Swatch', value: 'color' },
                { label: 'Icon', value: 'icon' },
                { label: 'Thumbnail Image', value: 'thumbnail' },
            ],
            required: true,
            admin: {
                description: 'Determines how these variants render on the product page grid.',
            },
        },
        {
            name: 'showLabel',
            type: 'checkbox',
            defaultValue: true,
            label: 'Show Label Text',
            admin: {
                description: 'Display the variant name alongside the swatch, icon, or thumbnail.',
                condition: (data) => data.uiStyle !== 'text',
            },
        },
    ],
})