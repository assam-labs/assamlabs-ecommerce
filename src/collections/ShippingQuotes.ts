import type { CollectionConfig } from 'payload'

export const ShippingQuotes: CollectionConfig = {
    slug: 'shipping-quotes',

    admin: {
        group: 'Ecommerce',
        useAsTitle: 'customer',
        defaultColumns: ['customer', 'destinationPincode', 'expiresAt', 'updatedAt'],
    },

    access: {
        read: ({ req }) => Boolean(req.user),
        create: () => false,
        update: () => false,
        delete: () => false,
    },

    fields: [
        {
            name: 'customer',
            type: 'relationship',
            relationTo: 'users',
            required: true,
            unique: true,
            index: true,
        },
        {
            name: 'destinationPincode',
            type: 'text',
            required: true,
        },
        {
            name: 'provider',
            type: 'text',
            required: true,
            defaultValue: 'shiprocket',
        },
        {
            name: 'options',
            type: 'array',
            required: true,
            fields: [
                {
                    name: 'hash',
                    type: 'text',
                    required: true,
                },
                {
                    name: 'courierId',
                    type: 'number',
                    required: true,
                },
                {
                    name: 'courierName',
                    type: 'text',
                    required: true,
                },
                {
                    name: 'rate',
                    type: 'number',
                    required: true,
                    min: 0,
                },
                {
                    name: 'estimatedDeliveryDays',
                    type: 'text',
                    required: true,
                },
                {
                    name: 'estimatedDeliveryDate',
                    type: 'text',
                },
                {
                    name: 'rating',
                    type: 'number',
                },
            ],
        },
        {
            name: 'expiresAt',
            type: 'date',
            required: true,
        },
    ],

    timestamps: true,
}