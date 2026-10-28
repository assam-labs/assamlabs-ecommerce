
import type {
    PaymentAdapter,
    PaymentAdapterArgs,
} from '@payloadcms/plugin-ecommerce/types'
import {
    createHmac,
    randomUUID,
    timingSafeEqual,
} from 'node:crypto'
import type { Field, GroupField } from 'payload'
import Razorpay from 'razorpay'

type RazorpayAdapterArgs = PaymentAdapterArgs & {
    keyId: string
    keySecret: string
}

type CreatedRazorpayOrder = {
    id: string
    amount: number
    currency: string
}

const ADDRESS_FIELDS = [
    'title',
    'firstName',
    'lastName',
    'company',
    'addressLine1',
    'addressLine2',
    'city',
    'state',
    'postalCode',
    'country',
    'phone',
] as const

export const razorpayAdapter = ({
    keyId,
    keySecret,
    groupOverrides,
    label = 'Razorpay',
}: RazorpayAdapterArgs): PaymentAdapter => {
    const baseFields: Field[] = [
        {
            name: 'orderID',
            type: 'text',
            label: 'Razorpay Order ID',
        },
        {
            name: 'paymentID',
            type: 'text',
            label: 'Razorpay Payment ID',
        },
    ]

    const group: GroupField = {
        name: 'razorpay',
        type: 'group',
        ...groupOverrides,
        admin: {
            condition: (data) => data?.paymentMethod === 'razorpay',
            ...groupOverrides?.admin,
        },
        fields:
            groupOverrides?.fields &&
                typeof groupOverrides.fields === 'function'
                ? groupOverrides.fields({ defaultFields: baseFields })
                : baseFields,
    }

    const getClient = () => {
        if (!keyId || !keySecret) {
            throw new Error('Razorpay credentials are missing.')
        }

        return new Razorpay({
            key_id: keyId,
            key_secret: keySecret,
        })
    }

    return {
        name: 'razorpay',
        label,
        group,

        initiatePayment: async ({ data, req }) => {
            const {
                cart,
                currency,
                customerEmail,
                billingAddress,
                shippingAddress,
            } = data

            if (currency?.toUpperCase() !== 'INR') {
                throw new Error('Razorpay checkout currently supports INR only.')
            }

            if (!cart?.items?.length) {
                throw new Error('Your cart is empty.')
            }

            const subtotal = cart.subtotal

            if (
                typeof subtotal !== 'number' ||
                !Number.isSafeInteger(subtotal) ||
                subtotal <= 0
            ) {
                throw new Error('The cart subtotal is invalid.')
            }

            if (
                !customerEmail ||
                typeof customerEmail !== 'string'
            ) {
                throw new Error('A valid customer email is required.')
            }

            const razorpay = getClient()

            const flattenedCart = cart.items.map((item) => {
                const productID =
                    typeof item.product === 'object'
                        ? item.product.id
                        : item.product

                const variantID = item.variant
                    ? typeof item.variant === 'object'
                        ? item.variant.id
                        : item.variant
                    : undefined

                const {
                    id: _id,
                    product: _product,
                    variant: _variant,
                    ...customProperties
                } = item

                return {
                    ...customProperties,
                    product: productID,
                    quantity: item.quantity,
                    ...(variantID ? { variant: variantID } : {}),
                }
            })

            const notes: Record<string, string> = {
                cartID: String(cart.id),
            }

            // Razorpay notes have a per-value size limit.
            for (const field of ADDRESS_FIELDS) {
                const value = shippingAddress?.[field]

                if (value !== undefined && value !== null && value !== '') {
                    const stringValue = String(value)

                    if (stringValue.length > 256) {
                        throw new Error(
                            `Shipping address field "${field}" exceeds Razorpay's note limit.`,
                        )
                    }

                    notes[`shipping_${field}`] = stringValue
                }
            }

            // Razorpay expects amount in paise.
            const razorpayOrder = (await razorpay.orders.create({
                amount: subtotal,
                currency: 'INR',
                receipt: `r_${randomUUID().replace(/-/g, '').slice(0, 20)}`,
                notes,
            })) as unknown as CreatedRazorpayOrder

            const transaction = await req.payload.create({
                collection: 'transactions',
                data: {
                    ...(req.user
                        ? { customer: req.user.id }
                        : { customerEmail }),
                    amount: Number(razorpayOrder.amount),
                    billingAddress,
                    cart: cart.id,
                    currency: 'INR',
                    items: flattenedCart,
                    paymentMethod: 'razorpay',
                    status: 'pending',
                    razorpay: {
                        orderID: razorpayOrder.id,
                    },
                },
                req,
            })

            return {
                message: 'Razorpay order created.',
                keyId,
                orderID: razorpayOrder.id,
                amount: Number(razorpayOrder.amount),
                currency: razorpayOrder.currency,
                transactionID: transaction.id,
            }
        },

        confirmOrder: async ({ data, req }) => {
            const paymentID = data.razorpay_payment_id
            const orderID = data.razorpay_order_id
            const signature = data.razorpay_signature

            if (
                typeof paymentID !== 'string' ||
                typeof orderID !== 'string' ||
                typeof signature !== 'string'
            ) {
                throw new Error('Razorpay payment details are incomplete.')
            }

            if (!keySecret) {
                throw new Error('Razorpay credentials are missing.')
            }

            const expectedSignature = createHmac('sha256', keySecret)
                .update(`${orderID}|${paymentID}`)
                .digest()

            const receivedSignature = Buffer.from(signature, 'hex')

            if (
                receivedSignature.length !== expectedSignature.length ||
                !timingSafeEqual(receivedSignature, expectedSignature)
            ) {
                throw new Error(
                    'Razorpay payment signature verification failed.',
                )
            }

            const razorpay = getClient()

            const result = await req.payload.find({
                collection: 'transactions',
                where: {
                    'razorpay.orderID': { equals: orderID },
                },
                limit: 1,
                depth: 0,
                req,
            })

            const transaction = result.docs[0]

            if (!transaction) {
                throw new Error(
                    'No transaction found for this Razorpay order.',
                )
            }

            if (transaction.status === 'succeeded' && transaction.order) {
                const existingOrderID =
                    typeof transaction.order === 'object'
                        ? transaction.order.id
                        : transaction.order

                return {
                    message: 'Order already confirmed.',
                    orderID: existingOrderID,
                    transactionID: transaction.id,
                }
            }

            if (transaction.status !== 'pending') {
                throw new Error(
                    `Cannot confirm a transaction with status "${transaction.status}".`,
                )
            }

            const [payment, razorpayOrder] = await Promise.all([
                razorpay.payments.fetch(paymentID),
                razorpay.orders.fetch(orderID),
            ])

            if (
                payment.order_id !== orderID ||
                payment.status !== 'captured' ||
                payment.amount !== transaction.amount ||
                payment.currency !== 'INR' ||
                razorpayOrder.id !== orderID ||
                razorpayOrder.amount !== transaction.amount ||
                razorpayOrder.currency !== 'INR' ||
                razorpayOrder.status !== 'paid'
            ) {
                throw new Error(
                    'Razorpay payment does not match the transaction.',
                )
            }

            const notes = razorpayOrder.notes ?? {}
            const cartID = notes.cartID

            if (!cartID) {
                throw new Error(
                    'Cart ID was not found in the Razorpay order.',
                )
            }

            const shippingAddress: Record<string, string> = {}

            for (const field of ADDRESS_FIELDS) {
                const value = notes[`shipping_${field}`]

                if (typeof value === 'string') {
                    shippingAddress[field] = value
                }
            }

            const customer =
                transaction.customer && typeof transaction.customer === 'object'
                    ? transaction.customer.id
                    : transaction.customer

            const customerEmail =
                transaction.customerEmail || data.customerEmail

            const order = await req.payload.create({
                collection: 'orders',
                data: {
                    amount: transaction.amount,
                    currency: 'INR',
                    ...(customer
                        ? { customer }
                        : customerEmail
                            ? { customerEmail }
                            : {}),
                    items: transaction.items,
                    shippingAddress,
                    status: 'processing',
                    transactions: [transaction.id],
                },
                req,
            })

            await req.payload.update({
                collection: 'carts',
                id: Number(cartID),
                data: {
                    purchasedAt: new Date().toISOString(),
                },
                req,
            })

            await req.payload.update({
                collection: 'transactions',
                id: transaction.id,
                data: {
                    order: order.id,
                    status: 'succeeded',
                    razorpay: {
                        orderID,
                        paymentID,
                    },
                },
                req,
            })

            return {
                message: 'Payment verified and order created.',
                orderID: order.id,
                transactionID: transaction.id,
                ...(order.accessToken
                    ? { accessToken: order.accessToken }
                    : {}),
            }
        },
    }
}
