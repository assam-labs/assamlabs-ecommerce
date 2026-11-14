
import type { PayloadRequest } from 'payload'
import { orderConfirmationEmail } from './templates/order-confirmation'

const formatINR = (amount?: number | string | null): string => {
    const value = Number(amount ?? 0)

    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
    }).format(Number.isFinite(value) ? value / 100 : 0)
}

const getAddress = (
    address?: Record<string, unknown> | null,
): string => {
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
        .filter(
            (value): value is string | number =>
                typeof value === 'string' || typeof value === 'number',
        )
        .map(String)
        .filter(Boolean)
        .join(', ')
}

const getWebsiteUrl = (): string | null => {
    const value = process.env.NEXT_PUBLIC_SERVER_URL?.trim()

    if (!value) return null

    try {
        const url = new URL(value)

        return url.toString().replace(/\/+$/, '')
    } catch {
        return null
    }
}

const getLogoUrl = (
    logo: unknown,
    websiteUrl: string | null,
): string | null => {
    if (!logo || typeof logo !== 'object') return null

    const mediaUrl = (logo as { url?: unknown }).url

    if (typeof mediaUrl !== 'string' || !mediaUrl.trim()) {
        return null
    }

    try {
        const url = websiteUrl
            ? new URL(mediaUrl, websiteUrl)
            : new URL(mediaUrl)

        // Email templates should use HTTPS image URLs.
        if (url.protocol !== 'https:') return null

        return url.toString()
    } catch {
        return null
    }
}

const getCustomerEmail = (order: any): string | null => {
    const customer =
        order.customer && typeof order.customer === 'object'
            ? order.customer
            : null

    const email = customer?.email || order.customerEmail

    return typeof email === 'string' && email.trim()
        ? email.trim()
        : null
}

const getCustomerName = (order: any): string => {
    const customer =
        order.customer && typeof order.customer === 'object'
            ? order.customer
            : null

    const name = customer?.name

    if (typeof name === 'string' && name.trim()) {
        return name.trim()
    }

    const addressName = [
        order.shippingAddress?.firstName,
        order.shippingAddress?.lastName,
    ]
        .filter((value: unknown) => typeof value === 'string' && value.trim())
        .join(' ')

    return addressName || 'Customer'
}

const getOrderDate = (value: unknown): string => {
    if (!value) return ''

    const date = new Date(value as string | number)

    if (Number.isNaN(date.getTime())) return ''

    return date.toLocaleDateString('en-IN')
}

export async function sendOrderConfirmationEmail(
    req: PayloadRequest,
    orderId: string,
): Promise<void> {
    try {
        // Find the order using its public orderId.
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

        // Find the receipt using the internal Payload order ID.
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

        const customerEmail = getCustomerEmail(order)

        if (!customerEmail) {
            throw new Error(
                `Customer email not found for order: ${orderId}`,
            )
        }

        // Fetch global site settings, including the populated logo.
        const siteSettings = await req.payload.findGlobal({
            slug: 'site-settings',
            depth: 2,
            overrideAccess: true,
            req,
        }) as any

        const websiteUrl = getWebsiteUrl()

        const logo = getLogoUrl(
            siteSettings?.logo,
            websiteUrl,
        )

        const siteName =
            typeof siteSettings?.siteName === 'string' &&
                siteSettings.siteName.trim()
                ? siteSettings.siteName.trim()
                : process.env.SITE_NAME?.trim() || 'Online Store'

        // Build receipt items safely.
        const items = (Array.isArray(receipt.items) ? receipt.items : [])
            .map((item: any) => {
                const product =
                    item?.product && typeof item.product === 'object'
                        ? item.product
                        : null

                const variant =
                    item?.variant && typeof item.variant === 'object'
                        ? item.variant
                        : null

                return {
                    name:
                        typeof product?.title === 'string' &&
                            product.title.trim()
                            ? product.title.trim()
                            : 'Product',

                    variant:
                        typeof variant?.title === 'string' &&
                            variant.title.trim()
                            ? variant.title.trim()
                            : null,

                    quantity: Math.max(0, Number(item?.quantity) || 0),

                    unitPrice: formatINR(item?.unitPrice),

                    total: formatINR(item?.lineTotal),
                }
            })

        const pricing = receipt.pricing || {}

        const { subject, html } = orderConfirmationEmail({
            siteName,
            websiteUrl,
            logo,
            orderUrl: websiteUrl
                ? `${websiteUrl}/orders`
                : null,

            customerName: getCustomerName(order),
            orderId:
                typeof order.orderId === 'string'
                    ? order.orderId
                    : orderId,

            orderDate: getOrderDate(receipt.issuedAt),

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

        console.info(
            `[Email] Order confirmation sent for ${orderId}`,
        )
    } catch (error) {
        // Email failure must never interrupt successful order confirmation.
        console.error(
            `[Email] Failed to send confirmation for ${orderId}`,
            error,
        )
    }
}
