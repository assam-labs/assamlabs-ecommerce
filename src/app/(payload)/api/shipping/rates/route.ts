import { packIntoBox } from '@/lib/shipping/packIntoBox'
import { getShiprocketToken } from '@/lib/shiprocket'
import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

const SHIPROCKET_API = 'https://apiv2.shiprocket.in/v1/external'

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
        const body = (await request.json()) as RatesRequest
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

        if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
            return NextResponse.json(
                { error: 'Provide between 1 and 50 cart items.' },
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

        const payload = await getPayload({ config })

        // Get the single default pickup address from Site Settings.
        const settings = await payload.findGlobal({
            slug: 'site-settings',
            depth: 1,
        })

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

                // Variant-enabled products must use variant shipping fields only.
                shipping = {
                    weight: variant.weight,
                    length: variant.length,
                    width: variant.width,
                    height: variant.height,
                }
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

        return NextResponse.json({
            pickupPincode,
            destinationPincode,
            totalWeightKg,
            package: box,
            rates: data,
        })
    } catch (error) {
        console.error('Shipping rate calculation failed:', error)

        return NextResponse.json(
            { error: 'Unable to calculate shipping rates.' },
            { status: 500 },
        )
    }
}
