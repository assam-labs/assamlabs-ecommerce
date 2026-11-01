import { adminOnly } from '@/access/adminOnly'
import { checkRole } from '@/access/utilities'
import type { CollectionConfig, TextFieldSingleValidation } from 'payload'

export const PickupAddresses: CollectionConfig = {
    slug: 'pickupAddresses',
    labels: {
        singular: 'Pickup Address',
        plural: 'Pickup Addresses',
    },
    admin: {
        useAsTitle: 'name',
        defaultColumns: ['name', 'city', 'state', 'pincode'],
        group: 'Ecommerce',
    },
    access: {
        admin: ({ req: { user } }) => checkRole(['admin'], user),
        create: adminOnly,
        read: () => true,
        update: adminOnly,
        delete: adminOnly,
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
            label: 'Location Name',
            admin: {
                description: 'For example, Guwahati Warehouse.',
            },
        },
        {
            name: 'contactName',
            type: 'text',
            required: true,
            label: 'Contact Person',
        },
        {
            name: 'phone',
            type: 'text',
            required: true,
            label: 'Contact Phone',
        },
        {
            name: 'addressLine1',
            type: 'text',
            required: true,
            label: 'Address Line 1',
        },
        {
            name: 'addressLine2',
            type: 'text',
            label: 'Address Line 2',
        },
        {
            name: 'city',
            type: 'text',
            required: true,
        },
        {
            name: 'state',
            type: 'text',
            required: true,
        },
        {
            name: 'pincode',
            type: 'text',
            required: true,
            label: 'Pickup Pincode',
            minLength: 6,
            maxLength: 6,
            admin: {
                description: 'Enter the 6-digit Indian postal PIN code.',
            },
            validate: ((value) => {
                if (typeof value !== 'string' || !/^\d{6}$/.test(value)) {
                    return 'Enter a valid 6-digit Indian PIN code.'
                }

                return true
            }) satisfies TextFieldSingleValidation,
        },
        {
            name: 'country',
            type: 'text',
            required: true,
            defaultValue: 'India',
        },
    ],
}
