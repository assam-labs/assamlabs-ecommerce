
import type { PayloadRequest } from 'payload'
import { orderConfirmationEmail } from './templates/order-confirmation'

const formatINR = (amountInPaise: number) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
    }).format(amountInPaise / 100)

const getAddress = (address: Record<string, unknown> | null | undefined) => {
    if (!address) return ''

    return [
        address.firstName,
        address.lastName,
        address.company,
        address.addressLine1,
        address.addressLine2,
        address.city,
        address.state,
        address.postalCode,
        address.country,
    ]
        .filter(Boolean)
        .join(', ')
}

export async function sendOrderConfirmationEmail(
    req: PayloadRequest,
    orderId: string,
): Promise<void> {
    try {
        // Find the order using its public orderId, NOT its Payload id.
        const orderResult = await req.payload.find({
            collection: 'orders',
            where: {
                orderId: {
                    equals: orderId,
                },
            },
            limit: 1,
            depth: 2,
            overrideAccess: true,
            req,
        })

        const order = orderResult.docs[0] as any

        if (!order) {
            throw new Error(`Order not found: ${orderId}`)
        }

        // Use the internal order id only for the receipt relationship.
        const receiptResult = await req.payload.find({
            collection: 'receipts',
            where: {
                order: {
                    equals: order.id,
                },
            },
            limit: 1,
            depth: 2,
            overrideAccess: true,
            req,
        })

        const receipt = receiptResult.docs[0] as any

        if (!receipt) {
            throw new Error(`Receipt not found for order: ${orderId}`)
        }

        const customer = order.customer

        const customerEmail =
            customer && typeof customer === 'object'
                ? customer.email
                : order.customerEmail

        if (!customerEmail) {
            throw new Error(`Customer email not found for order: ${orderId}`)
        }

        const customerName =
            customer?.name ||
            [
                order.shippingAddress?.firstName,
                order.shippingAddress?.lastName,
            ]
                .filter(Boolean)
                .join(' ') ||
            'Customer'

        const items = (receipt.items || []).map((item: any) => ({
            name:
                item.product && typeof item.product === 'object'
                    ? item.product.title
                    : 'Product',
            variant:
                item.variant && typeof item.variant === 'object'
                    ? item.variant.title
                    : null,
            quantity: item.quantity,
            unitPrice: formatINR(item.unitPrice),
            total: formatINR(item.lineTotal),
        }))

        const pricing = receipt.pricing

        // Website base URL from environment variables.
        const websiteUrl = process.env.NEXT_PUBLIC_SERVER_URL?.replace(/\/+$/, '')

        const { subject, html } = orderConfirmationEmail({
            siteName: process.env.SITE_NAME || 'Online Store',
            websiteUrl,
            orderUrl: websiteUrl ? `${websiteUrl}/orders` : null,

            customerName,
            orderId: order.orderId,
            orderDate: new Date(receipt.issuedAt).toLocaleDateString('en-IN'),
            items,
            subtotal: formatINR(pricing.subtotal),
            shipping: formatINR(pricing.shippingCharge),
            discount: formatINR(pricing.discount),
            total: formatINR(pricing.grandTotal),
            shippingAddress: getAddress(order.shippingAddress),
        })

        await req.payload.sendEmail({
            to: customerEmail,
            subject,
            html,
        })

        console.info(`[Email] Order confirmation sent for ${orderId}`)
    } catch (error) {
        // Email failure must not interrupt successful order confirmation.
        console.error(`[Email] Failed to send confirmation for ${orderId}`, error)
    }
}
