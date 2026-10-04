import type { Block } from 'payload'

export const SearchBlock: Block = {
    slug: 'search',

    fields: [
        {
            name: 'heading',
            type: 'text',
            defaultValue: 'Search our store',
        },
        {
            name: 'subheading',
            type: 'textarea',
            defaultValue: 'Find products, collections, and more.',
        },
        {
            name: 'placeholder',
            type: 'text',
            defaultValue: 'Search for products...',
        },
    ],

    interfaceName: 'SearchBlock',

    labels: {
        plural: 'Search Blocks',
        singular: 'Search Block',
    },
}