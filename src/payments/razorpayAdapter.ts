import { sendOrderConfirmationEmail } from '@/email/send-order-confirmation'
import type {
    PaymentAdapter,
    PaymentAdapterArgs,
} from '@payloadcms/plugin-ecommerce/types'
import {
    createHmac,
    randomUUID,
    timingSafeEqual,
} from 'node:crypto'
import type { Field, GroupField, PayloadRequest } from 'payload'
import Razorpay from 'razorpay'

type RazorpayShippingAddress = Record<string, unknown> & {
    postalCode?: string
    shippingQuoteHash?: string
}

type RazorpayPaymentData = {
    cart: {
        id: string | number
    }
    currency: string
    customerEmail: string
    billingAddress: Record<string, unknown>
    shippingAddress?: RazorpayShippingAddress
}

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

    /**
     * Create a receipt using existing transaction items.
     *
     * No transaction fields are added or modified.
     * Prices are retrieved from the existing product/variant records.
     */
    const createReceipt = async ({
        req,
        orderID,
        items,
        shippingRate,
    }: {
        req: PayloadRequest
        orderID: string | number
        items: unknown
        shippingRate: unknown
    }) => {
        if (!Array.isArray(items) || items.length === 0) {
            throw new Error('The confirmed order has no receipt items.')
        }

        // Prevent duplicate receipts when order confirmation is retried.
        const existingReceipt = await req.payload.find({
            collection: 'receipts',
            where: {
                order: {
                    equals: orderID,
                },
            },
            limit: 1,
            depth: 0,
            overrideAccess: true,
            req,
        })

        if (existingReceipt.docs.length > 0) {
            return {
                receipt: existingReceipt.docs[0],
                existed: true,
            }
        }

        const receiptItems = []
        let subtotal = 0

        for (const rawItem of items) {
            const item = rawItem as Record<string, unknown>

            const productValue = item.product
            const variantValue = item.variant
            const quantity = item.quantity

            const productID =
                productValue && typeof productValue === 'object'
                    ? (productValue as { id?: string | number }).id
                    : productValue

            const variantID =
                variantValue && typeof variantValue === 'object'
                    ? (variantValue as { id?: string | number }).id
                    : variantValue

            if (
                (typeof productID !== 'string' &&
                    typeof productID !== 'number') ||
                !productID ||
                typeof quantity !== 'number' ||
                !Number.isSafeInteger(quantity) ||
                quantity <= 0
            ) {
                throw new Error(
                    'A confirmed order item has invalid product or quantity data.',
                )
            }

            let unitPrice: unknown

            if (
                variantID !== undefined &&
                variantID !== null &&
                variantID !== ''
            ) {
                if (
                    typeof variantID !== 'string' &&
                    typeof variantID !== 'number'
                ) {
                    throw new Error(
                        'A confirmed order item has an invalid variant ID.',
                    )
                }

                const variant = await req.payload.findByID({
                    collection: 'variants',
                    id: variantID,
                    depth: 0,
                    overrideAccess: true,
                    req,
                })

                unitPrice = variant.priceInINR
            } else {
                const product = await req.payload.findByID({
                    collection: 'products',
                    id: productID,
                    depth: 0,
                    overrideAccess: true,
                    req,
                })

                unitPrice = product.priceInINR
            }

            if (
                typeof unitPrice !== 'number' ||
                !Number.isSafeInteger(unitPrice) ||
                unitPrice < 0
            ) {
                throw new Error(
                    'A confirmed order item has an invalid INR price.',
                )
            }

            const lineTotal = unitPrice * quantity

            if (!Number.isSafeInteger(lineTotal)) {
                throw new Error(
                    'A confirmed order item has an invalid line total.',
                )
            }

            subtotal += lineTotal

            if (!Number.isSafeInteger(subtotal)) {
                throw new Error('The receipt subtotal is invalid.')
            }

            receiptItems.push({
                product: productID,
                ...(variantID !== undefined &&
                    variantID !== null &&
                    variantID !== ''
                    ? { variant: variantID }
                    : {}),
                quantity,
                unitPrice,
                lineTotal,
            })
        }

        // Razorpay notes store shipping_rate in rupees.
        // Receipt amounts are stored in paise.
        const shippingRateInRupees = Number(shippingRate ?? 0)

        if (
            !Number.isFinite(shippingRateInRupees) ||
            shippingRateInRupees < 0
        ) {
            throw new Error(
                'The confirmed order has an invalid shipping charge.',
            )
        }

        const shippingCharge = Math.round(
            shippingRateInRupees * 100,
        )

        const discount = 0
        const grandTotal = subtotal - discount + shippingCharge

        if (!Number.isSafeInteger(grandTotal)) {
            throw new Error('The receipt grand total is invalid.')
        }

        const receipt = await req.payload.create({
            collection: 'receipts',
            data: {
                order: orderID,
                issuedAt: new Date().toISOString(),
                currency: 'INR',
                items: receiptItems,
                pricing: {
                    subtotal,
                    discount,
                    shippingCharge,
                    grandTotal,
                },
            },
            depth: 0,
            overrideAccess: true,
            req,
        })

        // Send email

        return {
            receipt,
            existed: false,
        }
    }

    return {
        name: 'razorpay',
        label,
        group,

        initiatePayment: async ({ data, req }) => {
            const paymentData = data as typeof data & RazorpayPaymentData

            const {
                cart,
                currency,
                customerEmail,
                billingAddress,
                shippingAddress,
            } = paymentData

            const shippingQuoteHash = shippingAddress?.shippingQuoteHash

            if (currency?.toUpperCase() !== 'INR') {
                throw new Error(
                    'Razorpay checkout currently supports INR only.',
                )
            }

            if (!cart?.id) {
                throw new Error('A valid cart is required.')
            }

            if (
                !customerEmail ||
                typeof customerEmail !== 'string'
            ) {
                throw new Error('A valid customer email is required.')
            }

            // Shipping quotes are restricted to authenticated customers.
            if (!req.user) {
                throw new Error(
                    'Please log in before proceeding with checkout.',
                )
            }

            // Validate the shipping quote hash.
            if (
                typeof shippingQuoteHash !== 'string' ||
                !shippingQuoteHash.trim()
            ) {
                throw new Error(
                    'Shipping quote hash is missing from payment data. Please refresh shipping options.',
                )
            }

            // Validate the shipping postal code.
            const postalCode = shippingAddress?.postalCode

            if (
                typeof postalCode !== 'string' ||
                !postalCode.trim()
            ) {
                throw new Error(
                    'Shipping postal code is missing from payment data.',
                )
            }

            // Fetch the cart from the database.
            const trustedCart = await req.payload.findByID({
                collection: 'carts',
                id: cart.id,
                depth: 0,
                overrideAccess: false,
                req,
            })

            if (
                !trustedCart.items ||
                !Array.isArray(trustedCart.items) ||
                trustedCart.items.length === 0
            ) {
                throw new Error('Your cart is empty.')
            }

            if (trustedCart.currency?.toUpperCase() !== 'INR') {
                throw new Error('The cart currency must be INR.')
            }

            // Recalculate prices from the database.
            // Prices are stored in paise: 49900 = ₹499.
            let calculatedSubtotal = 0

            for (const item of trustedCart.items) {
                if (
                    !Number.isSafeInteger(item.quantity) ||
                    item.quantity <= 0
                ) {
                    throw new Error(
                        'Cart quantities must be positive integers.',
                    )
                }

                let price: unknown

                if (item.variant) {
                    const variantID =
                        typeof item.variant === 'object'
                            ? item.variant.id
                            : item.variant

                    const variant = await req.payload.findByID({
                        collection: 'variants',
                        id: variantID,
                        depth: 0,
                        overrideAccess: true,
                        req,
                    })

                    price = variant.priceInINR
                } else {
                    if (!item.product) {
                        throw new Error(
                            'A cart item is missing its product.',
                        )
                    }

                    const productID =
                        typeof item.product === 'object'
                            ? item.product.id
                            : item.product

                    const product = await req.payload.findByID({
                        collection: 'products',
                        id: productID,
                        depth: 0,
                        overrideAccess: true,
                        req,
                    })

                    price = product.priceInINR
                }

                if (
                    typeof price !== 'number' ||
                    !Number.isSafeInteger(price) ||
                    price <= 0
                ) {
                    throw new Error(
                        'A cart item has an invalid or missing price.',
                    )
                }

                calculatedSubtotal += price * item.quantity

                if (!Number.isSafeInteger(calculatedSubtotal)) {
                    throw new Error(
                        'The calculated subtotal is invalid.',
                    )
                }
            }

            if (
                typeof trustedCart.subtotal !== 'number' ||
                trustedCart.subtotal !== calculatedSubtotal
            ) {
                throw new Error(
                    'Cart subtotal does not match current product prices. Refresh your cart and try again.',
                )
            }

            const subtotal = calculatedSubtotal

            // Find the customer's latest shipping quote.
            const quoteResult = await req.payload.find({
                collection: 'shipping-quotes',
                where: {
                    customer: {
                        equals: req.user.id,
                    },
                },
                limit: 1,
                depth: 0,
                overrideAccess: true,
                req,
            })

            const shippingQuote = quoteResult.docs[0]

            if (!shippingQuote) {
                throw new Error(
                    'Shipping quote not found. Please refresh shipping options.',
                )
            }

            // Validate quote expiry.
            if (
                new Date(shippingQuote.expiresAt).getTime() <= Date.now()
            ) {
                throw new Error(
                    'Your shipping quote has expired. Please refresh shipping options.',
                )
            }

            // Validate destination PIN code.
            if (
                shippingQuote.destinationPincode !== postalCode.trim()
            ) {
                throw new Error(
                    'Shipping address does not match the selected shipping quote.',
                )
            }

            // Find the selected courier using its hash.
            const selectedOption = shippingQuote.options?.find(
                (option) => option.hash === shippingQuoteHash,
            )

            if (!selectedOption) {
                throw new Error(
                    'Selected shipping option is no longer available. Please refresh shipping options.',
                )
            }

            if (
                typeof selectedOption.rate !== 'number' ||
                !Number.isFinite(selectedOption.rate) ||
                selectedOption.rate < 0
            ) {
                throw new Error('Invalid shipping rate.')
            }

            // Fetch the current free-shipping threshold from Site Settings.
            const settings = await req.payload.findGlobal({
                slug: 'site-settings',
                depth: 0,
                overrideAccess: true,
                req,
            })

            const freeShippingThreshold = Number(
                settings.shipping?.freeShippingThreshold ?? 0,
            )

            // Convert the threshold from rupees to paise.
            const freeShippingThresholdInPaise =
                Number.isFinite(freeShippingThreshold) &&
                    freeShippingThreshold > 0
                    ? Math.round(freeShippingThreshold * 100)
                    : 0

            // Verify free-shipping eligibility independently.
            if (selectedOption.rate === 0) {
                if (
                    freeShippingThresholdInPaise === 0 ||
                    subtotal < freeShippingThresholdInPaise
                ) {
                    throw new Error(
                        'Free shipping eligibility could not be verified. Please refresh your shipping options.',
                    )
                }
            }

            // Shipping quote rate is stored in rupees.
            // Razorpay expects the amount in paise.
            const shippingAmount = Math.round(
                selectedOption.rate * 100,
            )

            const totalAmount = subtotal + shippingAmount

            if (
                !Number.isSafeInteger(totalAmount) ||
                totalAmount <= 0
            ) {
                throw new Error(
                    'The calculated payment amount is invalid.',
                )
            }

            const razorpay = getClient()

            // Prepare trusted cart items for the transaction.
            const flattenedCart = trustedCart.items.map((item) => {
                if (!item.product) {
                    throw new Error(
                        'A cart item is missing its product.',
                    )
                }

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

            // Store shipping details in Razorpay notes.
            const notes: Record<string, string> = {
                cartID: String(trustedCart.id),
                shipping_provider: String(shippingQuote.provider),
                shipping_courier: String(selectedOption.courierName),
                shipping_rate: String(selectedOption.rate),
            }

            for (const field of ADDRESS_FIELDS) {
                const value = shippingAddress?.[field]

                if (
                    value !== undefined &&
                    value !== null &&
                    value !== ''
                ) {
                    const stringValue = String(value)

                    if (stringValue.length > 256) {
                        throw new Error(
                            `Shipping address field "${field}" exceeds Razorpay's note limit.`,
                        )
                    }

                    notes[`shipping_${field}`] = stringValue
                }
            }

            // Create Razorpay order.
            const razorpayOrder =
                (await razorpay.orders.create({
                    amount: totalAmount,
                    currency: 'INR',
                    receipt: `r_${randomUUID()
                        .replace(/-/g, '')
                        .slice(0, 20)}`,
                    notes,
                })) as unknown as CreatedRazorpayOrder

            // Create Payload transaction.
            const transaction = await req.payload.create({
                collection: 'transactions',
                data: {
                    customer: req.user.id,
                    amount: Number(razorpayOrder.amount),
                    billingAddress,
                    cart: trustedCart.id,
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

        confirmOrder: async ({
            data,
            req,
            finalizeOrder,
        }) => {
            const paymentID = data.razorpay_payment_id
            const orderID = data.razorpay_order_id
            const signature = data.razorpay_signature

            if (
                typeof paymentID !== 'string' ||
                typeof orderID !== 'string' ||
                typeof signature !== 'string'
            ) {
                throw new Error(
                    'Razorpay payment details are incomplete.',
                )
            }

            if (!keySecret) {
                throw new Error('Razorpay credentials are missing.')
            }

            // Verify the Razorpay signature using the server secret.
            const expectedSignature = createHmac(
                'sha256',
                keySecret,
            )
                .update(`${orderID}|${paymentID}`)
                .digest()

            let receivedSignature: Buffer

            try {
                if (!/^[a-f0-9]{64}$/i.test(signature)) {
                    throw new Error('Invalid signature format.')
                }

                receivedSignature = Buffer.from(signature, 'hex')
            } catch {
                throw new Error(
                    'Razorpay payment signature verification failed.',
                )
            }

            if (
                receivedSignature.length !== expectedSignature.length ||
                !timingSafeEqual(
                    receivedSignature,
                    expectedSignature,
                )
            ) {
                throw new Error(
                    'Razorpay payment signature verification failed.',
                )
            }

            const razorpay = getClient()

            // Find the canonical Payload transaction for this Razorpay order.
            const result = await req.payload.find({
                collection: 'transactions',
                where: {
                    'razorpay.orderID': {
                        equals: orderID,
                    },
                },
                limit: 1,
                depth: 0,
                overrideAccess: true,
                req,
            })

            const transaction = result.docs[0]

            if (!transaction) {
                throw new Error(
                    'No transaction found for this Razorpay order.',
                )
            }

            if (
                transaction.status !== 'pending' &&
                transaction.status !== 'processing' &&
                transaction.status !== 'succeeded'
            ) {
                throw new Error(
                    `Cannot confirm a transaction with status "${transaction.status}".`,
                )
            }

            const transactionAmount = transaction.amount

            if (
                typeof transactionAmount !== 'number' ||
                !Number.isSafeInteger(transactionAmount) ||
                transactionAmount <= 0 ||
                transaction.currency?.toUpperCase() !== 'INR'
            ) {
                throw new Error(
                    'The stored transaction amount or currency is invalid.',
                )
            }

            // Always verify with Razorpay, including on confirmation retries.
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
                    'Razorpay payment does not match the stored transaction.',
                )
            }

            // Recover the address saved when the Razorpay order was created.
            const notes = razorpayOrder.notes ?? {}
            const shippingAddress: Record<string, string> = {}

            for (const field of ADDRESS_FIELDS) {
                const value = notes[`shipping_${field}`]

                if (typeof value === 'string') {
                    shippingAddress[field] = value
                }
            }

            const customer =
                transaction.customer &&
                    typeof transaction.customer === 'object'
                    ? transaction.customer.id
                    : transaction.customer

            const customerEmail =
                transaction.customerEmail || data.customerEmail

            // Payload handles order creation, cart purchase,
            // inventory changes, and confirmation retries.
            const order = await finalizeOrder({
                transactionID: transaction.id,
                orderData: {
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
                },
            })

            const confirmedOrderID = order.orderId



            // Receipt generation must not affect successful payment confirmation.
            let receiptStatus:
                | 'created'
                | 'already_exists'
                | 'pending' = 'pending'

            let receiptError:
                | {
                    code: string
                    reference: string
                }
                | undefined

            const receiptReference = randomUUID()

            try {
                const payloadOrderID = order.id

                if (
                    typeof payloadOrderID !== 'string' &&
                    typeof payloadOrderID !== 'number'
                ) {
                    throw new Error(
                        'Confirmed order has an invalid Payload ID. Receipt cannot be created.',
                    )
                }

                const receiptResult = await createReceipt({
                    req,
                    orderID: payloadOrderID,
                    items: transaction.items,
                    shippingRate: notes.shipping_rate,
                })

                // 3. Send confirmation email after receipt creation
                if (typeof order.orderId === 'string') {
                    await sendOrderConfirmationEmail(req, order.orderId)
                }

                receiptStatus = receiptResult.existed
                    ? 'already_exists'
                    : 'created'
            } catch (error) {
                console.error(
                    '[Razorpay] Receipt creation failed after order confirmation.',
                    {
                        reference: receiptReference,
                        transactionID: transaction.id,
                        razorpayOrderID: orderID,
                        razorpayPaymentID: paymentID,
                        payloadOrderID: order.id,
                        publicOrderID: confirmedOrderID,
                        error,
                    },
                )

                receiptError = {
                    code: 'PAYMENT_CONFIRMED_RECEIPT_PENDING',
                    reference: receiptReference,
                }
            }

            return {
                message: 'Payment verified and order confirmed.',
                orderID: confirmedOrderID,
                transactionID: transaction.id,
                receiptStatus,
                ...(receiptError ? { receiptError } : {}),
                ...(typeof order.accessToken === 'string'
                    ? { accessToken: order.accessToken }
                    : {}),
            }
        },
    }
}