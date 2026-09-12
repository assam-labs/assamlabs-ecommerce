import type { Block } from 'payload'

export const ProductGridBlock: Block = {
    slug: 'productGrid',
    interfaceName: 'ProductGridBlock',
    fields: [
        {
            name: 'heading',
            type: 'text',
        },
        {
            name: 'description',
            type: 'textarea',
        },
        {
            name: 'productCount',
            type: 'number',
            required: true,
            defaultValue: 10,
            min: 1,
            admin: {
                description: 'Maximum number of products to display.',
            },
        },
        {
            name: 'selectionMode',
            type: 'select',
            required: true,
            defaultValue: 'category',
            options: [
                {
                    label: 'Category',
                    value: 'category',
                },
                {
                    label: 'Multiple Categories',
                    value: 'categories',
                },
                {
                    label: 'Manual Products',
                    value: 'manual',
                },
            ],
            admin: {
                description: 'Choose how products are selected for this grid.',
            },
        },
        {
            name: 'category',
            type: 'relationship',
            relationTo: 'categories',
            admin: {
                condition: (_, siblingData) => siblingData?.selectionMode === 'category',
                description: 'Select the category to load products from.',
            },
        },
        {
            name: 'categories',
            type: 'relationship',
            relationTo: 'categories',
            hasMany: true,
            admin: {
                condition: (_, siblingData) => siblingData?.selectionMode === 'categories',
                description: 'Select one or more categories to load products from.',
            },
        },
        {
            name: 'products',
            type: 'relationship',
            relationTo: 'products',
            hasMany: true,
            admin: {
                condition: (_, siblingData) => siblingData?.selectionMode === 'manual',
                description: 'Select the products to display.',
            },
        },
    ],
}