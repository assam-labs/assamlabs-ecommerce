
import { packIntoBox } from '@/lib/shipping/packIntoBox'
import { getShiprocketToken } from '@/lib/shiprocket'
import config from '@payload-config'
import { randomBytes } from 'crypto'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

const SHIPROCKET_API = 'https://apiv2.shiprocket.in/v1/external'
const QUOTE_VALIDITY_MINUTES = 15
const UNAVAILABLE_DELIVERY_DAYS = 'N/A'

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

type ShippingOption = {
    hash: string
    courierId: number
    courierName: string
    rate: number
    estimatedDeliveryDays: string
    estimatedDeliveryDate: string
    rating: number | null
}

type ShiprocketCourier = {
    courier_company_id?: number
    courier_name?: string
    rate?: number
    freight_charge?: number
    estimated_delivery_days?: string | number
    etd?: string
    rating?: number
}

type ShiprocketResponse = {
    data?: {
        available_courier_companies?: ShiprocketCourier[]
    }
}

type PackageDimensions = {
    length: number
    width: number
    height: number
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

function getDeliveryDays(value: string | number | undefined): string {
    if (value === undefined || value === null || String(value).trim() === '') {
        return UNAVAILABLE_DELIVERY_DAYS
    }

    return String(value)
}

function getEmptyDeliveryEstimate() {
    return {
        estimatedDeliveryDays: UNAVAILABLE_DELIVERY_DAYS,
        estimatedDeliveryDate: '',
    }
}

/**
 * Retrieves an optional delivery estimate from Shiprocket.
 * Failure to retrieve an estimate must never block internal shipping.
 */
async function getDeliveryEstimate({
    pickupPincode,
    destinationPincode,
    totalWeightKg,
    box,
}: {
    pickupPincode: string
    destinationPincode: string
    totalWeightKg: number
    box: PackageDimensions
}): Promise<{
    estimatedDeliveryDays: string
    estimatedDeliveryDate: string
}> {
    try {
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

        if (!response.ok) {
            const errorData: unknown = await response.json().catch(() => null)

            console.warn(
                'Shiprocket delivery estimate request failed:',
                response.status,
                errorData,
            )

            return getEmptyDeliveryEstimate()
        }

        const data = (await response.json()) as ShiprocketResponse

        const firstCourier =
            data.data?.available_courier_companies?.[0]

        if (!firstCourier) {
            return getEmptyDeliveryEstimate()
        }

        return {
            estimatedDeliveryDays: getDeliveryDays(
                firstCourier.estimated_delivery_days,
            ),
            estimatedDeliveryDate: firstCourier.etd ?? '',
        }
    } catch (error) {
        console.warn(
            'Shiprocket delivery estimate unavailable:',
            error instanceof Error ? error.message : error,
        )

        return getEmptyDeliveryEstimate()
    }
}

export async function POST(request: Request) {
    try {
        const payload = await getPayload({ config })

        // Authenticate customer.
        const { user } = await payload.auth({
            headers: await headers(),
        })

        if (!user) {
            return NextResponse.json(
                { error: 'You must be logged in to calculate shipping rates.' },
                { status: 401 },
            )
        }

        // Validate request body.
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
                (typeof item.productId === 'string' &&
                    !item.productId.trim()) ||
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
        const configuredFixedRate = shippingSettings?.fixedRate

        if (
            enableFixedRate &&
            (typeof configuredFixedRate !== 'number' ||
                !Number.isFinite(configuredFixedRate) ||
                configuredFixedRate < 0)
        ) {
            return NextResponse.json(
                { error: 'Configure a valid fixed shipping rate in Site Settings.' },
                { status: 500 },
            )
        }

        const fixedRate = configuredFixedRate ?? 0

        // Get default pickup address.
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

        // Calculate cart subtotal and package dimensions.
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

            let unitPriceInPaise = product.priceInINR

            // Variant dimensions and price take priority.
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

                unitPriceInPaise = variant.priceInINR
            }

            // Validate product or variant price.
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

            // Validate shipping dimensions.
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
            Number.isFinite(freeShippingThreshold) &&
                freeShippingThreshold > 0
                ? Math.round(freeShippingThreshold * 100)
                : 0

        const qualifiesForFreeShipping =
            freeShippingThresholdInPaise > 0 &&
            subtotalInPaise >= freeShippingThresholdInPaise

        // Calculate one outer package for the cart.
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

        // Determine which shipping method applies.
        const usesInternalShipping =
            qualifiesForFreeShipping || enableFixedRate

        let options: ShippingOption[]

        if (usesInternalShipping) {
            // Retrieve ETA if Shiprocket is configured and available.
            // Its courier rate is never used for internal shipping.
            const estimate = await getDeliveryEstimate({
                pickupPincode,
                destinationPincode,
                totalWeightKg,
                box: {
                    length: box.length,
                    width: box.width,
                    height: box.height,
                },
            })

            // Free shipping takes priority over fixed shipping.
            options = [
                {
                    hash: randomBytes(32).toString('hex'),
                    courierId: 100,
                    courierName: qualifiesForFreeShipping
                        ? `Free Shipping (Above ₹${freeShippingThreshold.toLocaleString('en-IN')})`
                        : 'Standard Shipping',
                    rate: qualifiesForFreeShipping ? 0 : fixedRate,
                    estimatedDeliveryDays: estimate.estimatedDeliveryDays,
                    estimatedDeliveryDate: estimate.estimatedDeliveryDate,
                    rating: null,
                },
            ]
        } else {
            // Normal live courier rates require Shiprocket.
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
                console.error(
                    'Shiprocket rate request failed:',
                    response.status,
                    data,
                )

                return NextResponse.json(
                    { error: 'Unable to retrieve shipping rates from Shiprocket.' },
                    { status: 502 },
                )
            }

            const ratesData = data as ShiprocketResponse

            const availableCouriers =
                ratesData.data?.available_courier_companies ?? []

            options = availableCouriers
                .map((courier): ShippingOption | null => {
                    const rate = Number(
                        courier.rate ?? courier.freight_charge,
                    )

                    const courierId = Number(courier.courier_company_id)

                    if (
                        !Number.isSafeInteger(courierId) ||
                        courierId <= 0 ||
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
                        estimatedDeliveryDays: getDeliveryDays(
                            courier.estimated_delivery_days,
                        ),
                        estimatedDeliveryDate: courier.etd ?? '',
                        rating:
                            typeof courier.rating === 'number' &&
                                Number.isFinite(courier.rating)
                                ? courier.rating
                                : null,
                    }
                })
                .filter(
                    (option): option is ShippingOption => option !== null,
                )
                .sort((a, b) => a.rate - b.rate)
        }

        if (options.length === 0) {
            return NextResponse.json(
                { error: 'No shipping options are available for this address.' },
                { status: 404 },
            )
        }

        // Find the customer's existing shipping quote.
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

        // Create or replace the customer's quote.
        const quoteData = {
            destinationPincode,
            provider: usesInternalShipping ? 'fixed' : 'shiprocket',
            options,
            expiresAt: new Date(
                Date.now() + QUOTE_VALIDITY_MINUTES * 60 * 1000,
            ).toISOString(),
        }

        const quote =
            existingQuotes.docs.length > 0
                ? await payload.update({
                    collection: 'shipping-quotes',
                    id: existingQuotes.docs[0].id,
                    data: quoteData,
                    overrideAccess: true,
                })
                : await payload.create({
                    collection: 'shipping-quotes',
                    data: {
                        customer: user.id,
                        ...quoteData,
                    },
                    overrideAccess: true,
                })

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
