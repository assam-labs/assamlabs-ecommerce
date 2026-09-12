import type { Block } from 'payload'

export const EcommerceHero: Block = {
    slug: 'ecommerceHero',

    fields: [
        {
            name: 'heading',
            type: 'text',
            required: true,
            defaultValue: 'Discover something new',
        },
        {
            name: 'subheading',
            type: 'textarea',
            defaultValue: 'Explore our latest products and collections.',
        },
    ],

    interfaceName: 'EcommerceHeroBlock',

    labels: {
        plural: 'Ecommerce Heroes',
        singular: 'Ecommerce Hero',
    },
}