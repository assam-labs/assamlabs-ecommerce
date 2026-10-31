import { APIError, type CollectionConfig } from 'payload'

export const ShipmentTracking: CollectionConfig = {
    slug: 'shipment-tracking',
    labels: {
        singular: 'Shipment Tracking',
        plural: 'Shipment Tracking',
    },
    admin: {
        group: 'Ecommerce',
        useAsTitle: 'awbCode',
        defaultColumns: ['awbCode', 'shipmentId', 'orderId', 'order', 'updatedAt'],
        description: 'Manage shipment tracking information associated with customer orders.',
    },
    access: {
        read: ({ req }) => Boolean(req.user?.roles?.includes('admin')),
        create: ({ req }) => Boolean(req.user?.roles?.includes('admin')),
        update: ({ req }) => Boolean(req.user?.roles?.includes('admin')),
        delete: ({ req }) => Boolean(req.user?.roles?.includes('admin')),
    },
    hooks: {
        beforeValidate: [
            ({ data }) => {
                if (
                    !data?.customerOrderId?.trim() &&
                    !data?.shipmentId?.trim() &&
                    !data?.awbCode?.trim()
                ) {
                    throw new APIError(
                        'At least one of Customer Order ID, Shipment ID, or AWB Code is required.',
                        400,
                    )
                }

                return data
            },
        ],
    },
    fields: [
        {
            name: 'order',
            type: 'relationship',
            relationTo: 'orders',
            required: true,
            label: 'Order',
        },
        {
            name: 'customerOrderId',
            type: 'text',
            index: true,
            label: 'Customer Order ID',
        },
        {
            name: 'shipmentId',
            type: 'text',
            index: true,
            label: 'Shipment ID',
        },
        {
            name: 'awbCode',
            type: 'text',
            unique: true,
            label: 'AWB Code',
        },
    ],
}   