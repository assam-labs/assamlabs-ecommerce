
import { getShiprocketToken } from '@/lib/shiprocket'
import config from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

const SHIPROCKET_API = 'https://apiv2.shiprocket.in/v1/external'

type RouteContext = {
    params: Promise<{ id: string }>
}

export async function GET(
    _request: Request,
    { params }: RouteContext,
) {
    try {
        const { id } = await params
        const payload = await getPayload({ config })

        // 1. Authenticate customer
        const { user } = await payload.auth({
            headers: await headers(),
        })

        if (!user) {
            return Response.json(
                { message: 'You must be logged in to view shipment tracking.' },
                { status: 401 },
            )
        }

        // 2. Retrieve shipment tracking record
        const tracking = await payload.findByID({
            collection: 'shipment-tracking',
            id,
            depth: 0,
            overrideAccess: true,
        })

        if (!tracking) {
            return Response.json(
                { message: 'Tracking record not found.' },
                { status: 404 },
            )
        }

        // 3. Verify associated order ownership
        const orderId =
            typeof tracking.order === 'object'
                ? tracking.order.id
                : tracking.order

        if (!orderId) {
            return Response.json(
                { message: 'No associated order found.' },
                { status: 404 },
            )
        }

        const order = await payload.findByID({
            collection: 'orders',
            id: orderId,
            user,
            overrideAccess: false,
        })

        if (!order) {
            return Response.json(
                { message: 'You are not authorized to access this tracking information.' },
                { status: 403 },
            )
        }

        // 4. Get Shiprocket authentication token
        const token = await getShiprocketToken()

        const requestHeaders = {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        }

        let endpoint: string

        // 5. Select tracking endpoint based on available identifier
        if (tracking.awbCode) {
            endpoint = `/courier/track/awb/${encodeURIComponent(tracking.awbCode)}`
        } else if (tracking.shipmentId) {
            endpoint = `/courier/track/shipment/${encodeURIComponent(String(tracking.shipmentId))}`
        } else if (tracking.customerOrderId) {
            // Retrieve Shiprocket order details first
            const response = await fetch(
                `${SHIPROCKET_API}/orders/show/${encodeURIComponent(tracking.customerOrderId)}`,
                {
                    headers: requestHeaders,
                    cache: 'no-store',
                },
            )

            const orderData = await response.json()

            if (!response.ok) {
                return Response.json(
                    {
                        message: 'Unable to retrieve Shiprocket order details.',
                        details: orderData,
                    },
                    { status: response.status },
                )
            }

            // Order details retrieved; tracking identifier resolution
            // will be implemented after inspecting the actual response.
            return Response.json({
                message: 'Shiprocket order details retrieved.',
                data: orderData,
            })
        } else {
            return Response.json(
                { message: 'No tracking identifier is available.' },
                { status: 400 },
            )
        }

        // 6. Fetch tracking information
        const response = await fetch(`${SHIPROCKET_API}${endpoint}`, {
            method: 'GET',
            headers: requestHeaders,
            cache: 'no-store',
        })

        const trackingData = await response.json()

        if (!response.ok) {
            return Response.json(
                {
                    message: 'Shiprocket tracking request failed.',
                    details: trackingData,
                },
                { status: response.status },
            )
        }

        // 7. Return tracking information
        return Response.json(trackingData)

    } catch (error) {
        console.error('Shipment tracking error:', error)

        return Response.json(
            { message: 'Unable to retrieve shipment tracking information.' },
            { status: 500 },
        )
    }
}
