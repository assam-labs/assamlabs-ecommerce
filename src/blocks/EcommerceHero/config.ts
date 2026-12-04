import type { Block } from 'payload'

export const EcommerceHero: Block = {
    slug: 'ecommerceHero',

    fields: [
        {
            name: 'eyebrow',
            type: 'text',
            label: 'Eyebrow Text',
            defaultValue: 'Discover something new',
            admin: {
                description: 'Small uppercase text displayed above the main heading.',
            },
        },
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
        {
            name: 'products',
            type: 'relationship',
            relationTo: 'products',
            hasMany: true,
            maxRows: 6,
            admin: {
                description: 'Select up to 6 products to display in this hero.',
            },
        },
        {
            name: 'categories',
            type: 'relationship',
            relationTo: 'categories',
            hasMany: true,
            maxRows: 6,
            admin: {
                description: 'Select up to 6 categories to display in this hero.',
            },
        },
    ],

    interfaceName: 'EcommerceHeroBlock',

    labels: {
        plural: 'Ecommerce Heroes',
        singular: 'Ecommerce Hero',
    },
}