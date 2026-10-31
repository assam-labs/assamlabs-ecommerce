import { packIntoBox } from '@/lib/shipping/packIntoBox'
import { getShiprocketToken } from '@/lib/shiprocket'
import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

const SHIPROCKET_API = 'https://apiv2.shiprocket.in/v1/external'

type ServiceabilityRequest = {
    destinationPincode: string
    productId: string | number
    variantId?: string | number | null
    quantity?: number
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

        let body: ServiceabilityRequest

        try {
            body = (await request.json()) as ServiceabilityRequest
        } catch {
            return NextResponse.json(
                { error: 'Invalid request body.' },
                { status: 400 },
            )
        }

        const {
            destinationPincode,
            productId,
            variantId,
            quantity = 1,
        } = body

        if (
            typeof destinationPincode !== 'string' ||
            !/^\d{6}$/.test(destinationPincode)
        ) {
            return NextResponse.json(
                { error: 'Enter a valid 6-digit PIN code.' },
                { status: 400 },
            )
        }

        if (
            (typeof productId !== 'string' && typeof productId !== 'number') ||
            (typeof productId === 'string' && !productId.trim()) ||
            !Number.isSafeInteger(quantity) ||
            quantity < 1 ||
            quantity > 100
        ) {
            return NextResponse.json(
                { error: 'Invalid product or quantity.' },
                { status: 400 },
            )
        }

        // Get the default pickup address from Site Settings.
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
                { error: 'The configured pickup address has an invalid PIN code.' },
                { status: 500 },
            )
        }

        // Fetch product shipping details.
        const product = await payload.findByID({
            collection: 'products',
            id: productId,
            depth: 0,
        })

        let shipping = {
            weight: product.weight,
            length: product.length,
            width: product.width,
            height: product.height,
        }

        // Use variant shipping details when variants are enabled.
        if (product.enableVariants === true) {
            if (variantId == null) {
                return NextResponse.json(
                    { error: 'Select a product variant before checking delivery.' },
                    { status: 400 },
                )
            }

            const variant = await payload.findByID({
                collection: 'variants',
                id: variantId,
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
        }

        if (
            !isPositiveNumber(shipping.weight) ||
            !isPositiveNumber(shipping.length) ||
            !isPositiveNumber(shipping.width) ||
            !isPositiveNumber(shipping.height)
        ) {
            return NextResponse.json(
                { error: 'Shipping weight and dimensions are not configured for this product.' },
                { status: 400 },
            )
        }

        // Calculate package dimensions.
        const box = packIntoBox(
            [
                {
                    length: shipping.length,
                    width: shipping.width,
                    height: shipping.height,
                    quantity,
                },
            ],
            {
                clearanceCm: 1,
                dimensionIncrementCm: 1,
            },
        )

        if (!box) {
            return NextResponse.json(
                { error: 'Unable to calculate package dimensions.' },
                { status: 400 },
            )
        }

        const totalWeightKg = (shipping.weight * quantity) / 1000

        // Check Shiprocket serviceability.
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
            console.error('Shiprocket serviceability error:', response.status, data)

            return NextResponse.json(
                { error: 'Unable to check delivery availability.' },
                { status: 502 },
            )
        }

        const serviceabilityData = data as {
            data?: {
                available_courier_companies?: Array<{
                    courier_company_id?: number
                    courier_name?: string
                    estimated_delivery_days?: string | number
                    etd?: string
                }>
            }
        }

        const couriers =
            serviceabilityData.data?.available_courier_companies ?? []

        if (couriers.length === 0) {
            return NextResponse.json({
                available: false,
                message: 'Delivery is not available for this PIN code.',
            })
        }

        return NextResponse.json({
            available: true,
            destinationPincode,
            estimatedDelivery: couriers[0].etd ?? null,
            estimatedDeliveryDays:
                couriers[0].estimated_delivery_days ?? null,
        })
    } catch (error) {
        console.error('Delivery serviceability check failed:', error)

        return NextResponse.json(
            { error: 'Unable to check delivery availability.' },
            { status: 500 },
        )
    }
}