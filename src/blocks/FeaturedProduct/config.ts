import type { Block } from 'payload'

export const FeaturedProduct: Block = {
    slug: 'featuredProduct',
    fields: [
        {
            name: 'product',
            type: 'relationship',
            relationTo: 'products',
            required: true,
        },
        {
            name: 'eyebrow',
            type: 'text',
            defaultValue: 'Featured Product',
        },
        {
            name: 'showRating',
            type: 'checkbox',
            defaultValue: true,
        },
        {
            name: 'showDescription',
            type: 'checkbox',
            defaultValue: true,
        },
        {
            name: 'showDiscount',
            type: 'checkbox',
            defaultValue: true,
        },
        {
            name: 'showWishlist',
            type: 'checkbox',
            defaultValue: true,
        },
        {
            name: 'showViewProduct',
            type: 'checkbox',
            defaultValue: true,
        },
        {
            name: 'buttonLabel',
            type: 'text',
            defaultValue: 'Add to Cart',
        },
    ],
}