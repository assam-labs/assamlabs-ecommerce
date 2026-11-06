
import type { CollectionConfig } from 'payload'

export const Receipts: CollectionConfig = {
    slug: 'receipts',

    labels: {
        singular: 'Receipt',
        plural: 'Receipts',
    },

    admin: {
        useAsTitle: 'receiptNumber',
        group: 'Ecommerce',
        defaultColumns: [
            'receiptNumber',
            'order',
            'grandTotal',
            'issuedAt',
        ],
        description: 'Permanent purchase and payment snapshots for orders.',
    },

    timestamps: true,

    fields: [
        // Receipt identity
        {
            name: 'receiptNumber',
            type: 'text',
            required: true,
            unique: true,
            index: true,
        },

        {
            name: 'order',
            type: 'relationship',
            relationTo: 'orders',
            required: true,
            unique: true,
            index: true,
        },

        {
            name: 'issuedAt',
            type: 'date',
            required: true,
        },
        {
            name: 'currency',
            type: 'text',
            required: true,
            defaultValue: 'INR',
        },

        // Purchased item snapshots
        {
            name: 'items',
            type: 'array',
            required: true,
            minRows: 1,
            fields: [
                {
                    name: 'product',
                    type: 'relationship',
                    relationTo: 'products',
                    required: true,
                },
                {
                    name: 'variant',
                    type: 'relationship',
                    relationTo: 'variants',
                },

                {
                    name: 'quantity',
                    type: 'number',
                    required: true,
                    min: 1,
                },
                {
                    name: 'unitPrice',
                    type: 'number',
                    required: true,
                    min: 0,
                    admin: {
                        description: 'Unit price at purchase time, stored in paise.',
                    },
                },
                {
                    name: 'lineTotal',
                    type: 'number',
                    required: true,
                    min: 0,
                    admin: {
                        description: 'Quantity multiplied by unit price, stored in paise.',
                    },
                },
            ],
        },

        // Financial breakdown
        {
            name: 'pricing',
            type: 'group',
            fields: [
                {
                    name: 'subtotal',
                    type: 'number',
                    required: true,
                    min: 0,
                    admin: {
                        description: 'Item subtotal in paise.',
                    },
                },
                {
                    name: 'discount',
                    type: 'number',
                    required: true,
                    min: 0,
                    defaultValue: 0,
                    admin: {
                        description: 'Total discount in paise.',
                    },
                },
                {
                    name: 'shippingCharge',
                    type: 'number',
                    required: true,
                    min: 0,
                    defaultValue: 0,
                    admin: {
                        description: 'Shipping amount charged in paise. Zero means free shipping.',
                    },
                },
                {
                    name: 'grandTotal',
                    type: 'number',
                    required: true,
                    min: 0,
                    admin: {
                        description: 'Final amount charged in paise.',
                    },
                },
            ],
        },

        // Payment snapshot
        {
            name: 'payment',
            type: 'group',
            fields: [
                {
                    name: 'provider',
                    type: 'text',
                    required: true,
                    defaultValue: 'razorpay',
                },
                {
                    name: 'transactionId',
                    type: 'text',

                    index: true,
                },
                {
                    name: 'providerOrderId',
                    type: 'text',

                    index: true,
                },
                {
                    name: 'amountPaid',
                    type: 'number',
                    required: true,
                    min: 0,
                    admin: {
                        description: 'Amount actually paid, in paise.',
                    },
                },
                {
                    name: 'status',
                    type: 'select',
                    required: true,
                    defaultValue: 'paid',
                    options: [
                        { label: 'Pending', value: 'pending' },
                        { label: 'Paid', value: 'paid' },
                        { label: 'Failed', value: 'failed' },
                        { label: 'Refunded', value: 'refunded' },
                        { label: 'Partially Refunded', value: 'partially-refunded' },
                    ],
                },
                {
                    name: 'paidAt',
                    type: 'date',
                },
            ],
        },
    ],
}
