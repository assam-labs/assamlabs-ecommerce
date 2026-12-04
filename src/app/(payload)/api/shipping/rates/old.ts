
import { packIntoBox } from '@/lib/shipping/packIntoBox'
import { getShiprocketToken } from '@/lib/shiprocket'
import config from '@payload-config'
import { randomBytes } from 'crypto'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

const SHIPROCKET_API = 'https://apiv2.shiprocket.in/v1/external'

const QUOTE_VALIDITY_MINUTES = 15

type ShippingItem = {
    productId: string | number
    variantId?: string | number | null
    quantity: number
}

type RatesRequest = {
    destinationPincode: string
    items: ShippingItem[]
}

type ShippingDimensions = {
    weight: unknown
    length: unknown
    width: unknown
    height: unknown
}

function getRelationID(value: unknown): string | number | null {
    if (typeof value === 'string' || typeof value === 'number') {
        return value
    }

    if (value && typeof value === 'object' && 'id' in value) {
        const id = (value as { id: unknown }).id

        if (typeof id === 'string' || typeof id === 'number') {
            return id
        }
    }

    return null
}

function sameID(a: unknown, b: unknown): boolean {
    const aID = getRelationID(a)
    const bID = getRelationID(b)

    return aID !== null && bID !== null && String(aID) === String(bID)
}

function isPositiveNumber(value: unknown): value is number {
    return (
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value > 0
    )
}

export async function POST(request: Request) {
    try {
        const payload = await getPayload({ config })

        // Authenticate the current customer.
        const { user } = await payload.auth({
            headers: await headers(),
        })

        if (!user) {
            return NextResponse.json(
                { error: 'You must be logged in to calculate shipping rates.' },
                { status: 401 },
            )
        }

        let body: RatesRequest

        try {
            body = (await request.json()) as RatesRequest
        } catch {
            return NextResponse.json(
                { error: 'Invalid request body.' },
                { status: 400 },
            )
        }

        const { destinationPincode, items } = body

        if (
            typeof destinationPincode !== 'string' ||
            !/^\d{6}$/.test(destinationPincode)
        ) {
            return NextResponse.json(
                { error: 'Enter a valid 6-digit destination pincode.' },
                { status: 400 },
            )
        }

        if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
            return NextResponse.json(
                { error: 'Provide between 1 and 100 cart items.' },
                { status: 400 },
            )
        }

        for (const item of items) {
            if (
                !item ||
                (typeof item.productId !== 'string' &&
                    typeof item.productId !== 'number') ||
                (typeof item.productId === 'string' && !item.productId.trim()) ||
                (item.variantId != null &&
                    typeof item.variantId !== 'string' &&
                    typeof item.variantId !== 'number') ||
                !Number.isSafeInteger(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > 100
            ) {
                return NextResponse.json(
                    { error: 'One or more cart items are invalid.' },
                    { status: 400 },
                )
            }
        }

        // Get Site Settings.
        const settings = await payload.findGlobal({
            slug: 'site-settings',
            depth: 1,
        })

        // Free shipping threshold is configured in rupees.
        const shippingSettings = (
            settings as typeof settings & {
                shipping?: {
                    freeShippingThreshold?: number | null
                    enableFixedRate?: boolean | null
                    fixedRate?: number | null
                }
            }
        ).shipping

        const freeShippingThreshold = Number(
            shippingSettings?.freeShippingThreshold ?? 0,
        )

        const enableFixedRate = shippingSettings?.enableFixedRate === true
        const fixedRate = Number(shippingSettings?.fixedRate ?? 0)

        // Get the single default pickup address from Site Settings.
        const pickupAddressID = getRelationID(settings.defaultPickupAddress)

        if (pickupAddressID === null) {
            return NextResponse.json(
                { error: 'Configure a default pickup address in Site Settings.' },
                { status: 500 },
            )
        }

        const pickupAddress =
            typeof settings.defaultPickupAddress === 'object' &&
                settings.defaultPickupAddress !== null &&
                'pincode' in settings.defaultPickupAddress
                ? settings.defaultPickupAddress
                : await payload.findByID({
                    collection: 'pickupAddresses',
                    id: pickupAddressID,
                    depth: 0,
                })

        const pickupPincode = String(pickupAddress.pincode ?? '')

        if (!/^\d{6}$/.test(pickupPincode)) {
            return NextResponse.json(
                { error: 'The configured pickup address has an invalid pincode.' },
                { status: 500 },
            )
        }

        let totalWeightGrams = 0
        let subtotalInPaise = 0

        const packingItems: {
            length: number
            width: number
            height: number
            quantity: number
        }[] = []

        for (const item of items) {
            const product = await payload.findByID({
                collection: 'products',
                id: item.productId,
                depth: 0,
            })

            let shipping: ShippingDimensions = {
                weight: product.weight,
                length: product.length,
                width: product.width,
                height: product.height,
            }

            // Use the product price initially.
            let unitPriceInPaise = product.priceInINR

            if (product.enableVariants === true) {
                if (item.variantId == null) {
                    return NextResponse.json(
                        {
                            error: `Select a variant for "${product.title}" before calculating shipping.`,
                        },
                        { status: 400 },
                    )
                }

                const variant = await payload.findByID({
                    collection: 'variants',
                    id: item.variantId,
                    depth: 0,
                })

                if (!sameID(variant.product, product.id)) {
                    return NextResponse.json(
                        { error: 'The selected variant does not belong to this product.' },
                        { status: 400 },
                    )
                }

                shipping = {
                    weight: variant.weight,
                    length: variant.length,
                    width: variant.width,
                    height: variant.height,
                }

                // Use the selected variant's price.
                unitPriceInPaise = variant.priceInINR
            }

            // Validate the price retrieved from Payload.
            if (
                typeof unitPriceInPaise !== 'number' ||
                !Number.isSafeInteger(unitPriceInPaise) ||
                unitPriceInPaise <= 0
            ) {
                return NextResponse.json(
                    { error: `A valid INR price must be set for "${product.title}".` },
                    { status: 400 },
                )
            }

            subtotalInPaise += unitPriceInPaise * item.quantity

            if (!Number.isSafeInteger(subtotalInPaise)) {
                return NextResponse.json(
                    { error: 'The cart subtotal is invalid.' },
                    { status: 400 },
                )
            }

            if (
                !isPositiveNumber(shipping.weight) ||
                !isPositiveNumber(shipping.length) ||
                !isPositiveNumber(shipping.width) ||
                !isPositiveNumber(shipping.height)
            ) {
                return NextResponse.json(
                    {
                        error: `Shipping weight and dimensions must be set to positive values for "${product.title}".`,
                    },
                    { status: 400 },
                )
            }

            totalWeightGrams += shipping.weight * item.quantity

            packingItems.push({
                length: shipping.length,
                width: shipping.width,
                height: shipping.height,
                quantity: item.quantity,
            })
        }

        // Check free shipping eligibility.
        const freeShippingThresholdInPaise =
            Number.isFinite(freeShippingThreshold) && freeShippingThreshold > 0
                ? Math.round(freeShippingThreshold * 100)
                : 0

        const qualifiesForFreeShipping =
            freeShippingThresholdInPaise > 0 &&
            subtotalInPaise >= freeShippingThresholdInPaise

        // Estimate one outer box for the entire cart.
        const box = packIntoBox(packingItems, {
            clearanceCm: 1,
            dimensionIncrementCm: 1,
        })

        if (!box) {
            return NextResponse.json(
                { error: 'Unable to calculate a package for these items.' },
                { status: 400 },
            )
        }

        const totalWeightKg = totalWeightGrams / 1000
        const token = await getShiprocketToken()

        const params = new URLSearchParams({
            pickup_postcode: pickupPincode,
            delivery_postcode: destinationPincode,
            weight: totalWeightKg.toFixed(3),
            length: String(box.length),
            breadth: String(box.width),
            height: String(box.height),
            cod: '0',
        })

        const response = await fetch(
            `${SHIPROCKET_API}/courier/serviceability/?${params.toString()}`,
            {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                },
                cache: 'no-store',
            },
        )

        const data: unknown = await response.json().catch(() => null)

        if (!response.ok) {
            console.error('Shiprocket rate request failed:', response.status, data)

            return NextResponse.json(
                { error: 'Unable to retrieve shipping rates from Shiprocket.' },
                { status: 502 },
            )
        }

        // Extract available courier options.
        const ratesData = data as {
            data?: {
                available_courier_companies?: Array<{
                    courier_company_id?: number
                    courier_name?: string
                    rate?: number
                    freight_charge?: number
                    estimated_delivery_days?: string | number
                    etd?: string
                    rating?: number
                }>
            }
        }

        const availableCouriers =
            ratesData.data?.available_courier_companies ?? []

        const options = availableCouriers
            .map((courier) => {
                const rate = Number(courier.rate ?? courier.freight_charge)
                const courierId = Number(courier.courier_company_id)

                if (
                    !Number.isFinite(courierId) ||
                    !courier.courier_name ||
                    !Number.isFinite(rate) ||
                    rate < 0
                ) {
                    return null
                }

                return {
                    hash: randomBytes(32).toString('hex'),
                    courierId,
                    courierName: courier.courier_name,
                    rate,
                    estimatedDeliveryDays: String(
                        courier.estimated_delivery_days ?? 'Not available',
                    ),
                    estimatedDeliveryDate: courier.etd ?? '',
                    rating:
                        typeof courier.rating === 'number' &&
                            Number.isFinite(courier.rating)
                            ? courier.rating
                            : null,
                }
            })
            .filter((option) => option !== null)
            .sort((a, b) => a.rate - b.rate)

        // If eligible, make only the cheapest courier free.
        // Other courier rates remain unchanged.
        // Apply free shipping first, otherwise apply fixed shipping rate.
        if (options.length > 0) {
            if (qualifiesForFreeShipping) {
                options[0] = {
                    ...options[0],
                    rate: 0,
                    courierName: `Free Shipping (Above ₹${freeShippingThreshold.toLocaleString('en-IN')})`,
                }
            } else if (enableFixedRate) {
                options[0] = {
                    ...options[0],
                    rate: fixedRate,
                    courierName: 'Standard Shipping',
                }
            }
        }

        // Find this customer's existing shipping quote.
        const existingQuotes = await payload.find({
            collection: 'shipping-quotes',
            where: {
                customer: {
                    equals: user.id,
                },
            },
            limit: 1,
            depth: 0,
            overrideAccess: true,
        })

        // Replace the old quote, or create a new one.
        const quoteData = {
            destinationPincode,
            provider: 'shiprocket',
            options,
            expiresAt: new Date(
                Date.now() + QUOTE_VALIDITY_MINUTES * 60 * 1000,
            ).toISOString(),
        }

        let quote

        if (existingQuotes.docs.length > 0) {
            quote = await payload.update({
                collection: 'shipping-quotes',
                id: existingQuotes.docs[0].id,
                data: quoteData,
                overrideAccess: true,
            })
        } else {
            quote = await payload.create({
                collection: 'shipping-quotes',
                data: {
                    customer: user.id,
                    ...quoteData,
                },
                overrideAccess: true,
            })
        }

        if (options.length === 0) {
            return NextResponse.json(
                { error: 'No shipping options are available for this address.' },
                { status: 404 },
            )
        }

        return NextResponse.json({
            pickupPincode,
            destinationPincode,
            totalWeightKg,
            package: box,
            quoteId: quote.id,
            expiresAt: quote.expiresAt,
            rates: {
                data: {
                    available_courier_companies: options,
                },
            },
        })
    } catch (error) {
        console.error('Shipping rate calculation failed:', error)

        return NextResponse.json(
            { error: 'Unable to calculate shipping rates.' },
            { status: 500 },
        )
    }
}
