import type { Block } from 'payload'

export const FourLatestItems: Block = {
    slug: 'fourLatestItems',

    fields: [
        {
            name: 'heading',
            type: 'text',
            defaultValue: 'Latest Products',
        },
    ],

    interfaceName: 'FourLatestItemsBlock',

    labels: {
        plural: 'Four Latest Items',
        singular: 'Four Latest Items',
    },
}