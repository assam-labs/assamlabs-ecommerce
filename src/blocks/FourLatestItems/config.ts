import type { Block } from 'payload'

export const FourLatestItems: Block = {
    slug: 'fourLatestItems',

    fields: [
        {
            name: 'heading',
            type: 'text',
            defaultValue: 'Latest Products',
        },
        {
            name: 'products',
            type: 'relationship',
            relationTo: 'products',
            hasMany: true,
            maxRows: 5,
            required: true,
            admin: {
                description: 'Select up to 5 products to display.',
            },
        },
    ],

    interfaceName: 'FourLatestItemsBlock',

    labels: {
        plural: 'Four Latest Items',
        singular: 'Four Latest Items',
    },
}