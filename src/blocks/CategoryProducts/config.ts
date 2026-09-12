import type { Block } from 'payload'

export const CategoryProductsBlock: Block = {
    slug: 'categoryProducts',
    fields: [
        {
            name: 'category',
            type: 'relationship',
            relationTo: 'categories',
            required: true,
        },
        {
            name: 'customHeading',
            type: 'text',
            admin: {
                description:
                    'Leave empty to use the selected category name.',
            },
        },
    ],
}