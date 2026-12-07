import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { adminOrPublishedStatus } from '@/access/adminOrPublishedStatus'
import { isDocumentOwner } from '@/access/isDocumentOwner'

export const Reviews: CollectionConfig = {
    slug: 'reviews',

    admin: {
        group: 'Ecommerce',
        defaultColumns: ['product', 'customer', 'rating', 'status', 'createdAt'],
        useAsTitle: 'title',
    },

    access: {
        // Anyone can read approved reviews
        read: adminOrPublishedStatus,

        // Any authenticated user can submit a review
        create: ({ req: { user } }) => Boolean(user),

        // Owner can update their own review, admin can update anything
        update: isDocumentOwner,

        // Only admin can delete reviews
        delete: adminOnly,
    },

    fields: [
        {
            name: 'status',
            type: 'select',
            defaultValue: 'pending',
            required: true,
            options: [
                {
                    label: 'Pending',
                    value: 'pending',
                },
                {
                    label: 'Approved',
                    value: 'approved',
                },
                {
                    label: 'Rejected',
                    value: 'rejected',
                },
            ],
            access: {
                create: () => true,
                read: () => true,
                update: ({ req: { user } }) => {
                    return Boolean(user?.roles?.includes('admin'))
                },
            },
        },
        {
            name: 'product',
            type: 'relationship',
            relationTo: 'products',
            required: true,
            index: true,
            admin: {
                readOnly: true,
            },
        },

        {
            name: 'customer',
            type: 'relationship',
            relationTo: 'users',
            required: true,
            index: true,
            admin: {
                readOnly: true,
            },
        },

        {
            name: 'rating',
            type: 'number',
            required: true,
            min: 1,
            max: 5,
            admin: {
                step: 1,
                readOnly: true,
            },

        },

        {
            name: 'title',
            type: 'text',
            required: true,
            admin: {
                readOnly: true,
            },
        },

        {
            name: 'content',
            type: 'textarea',
            required: true,
            admin: {
                readOnly: true,
            },
        },


    ],
}