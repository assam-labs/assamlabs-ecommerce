import config from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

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

        // Authenticate customer
        const { user } = await payload.auth({
            headers: await headers(),
        })

        if (!user) {
            return Response.json(
                { message: 'You must be logged in to view shipment tracking.' },
                { status: 401 },
            )
        }

        // Find tracking record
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

        // Verify order ownership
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

        return Response.json([
            {
                tracking_data: {
                    track_status: 1,
                    shipment_status: 42,
                    shipment_track: [
                        {
                            id: 185584215,
                            awb_code: '1091188857722',
                            courier_company_id: 10,
                            shipment_id: 168347943,
                            order_id: 168807908,
                            pickup_date: null,
                            delivered_date: null,
                            weight: '0.10',
                            packages: 1,
                            current_status: 'PICKED UP',
                            delivered_to: 'Mumbai',
                            destination: 'Mumbai',
                            consignee_name: 'Musarrat',
                            origin: 'PALWAL',
                            courier_agent_details: null,
                            edd: '2021-12-27 23:23:18',
                        },
                    ],
                    shipment_track_activities: [
                        {
                            date: '2021-12-23 14:23:18',
                            status: 'X-PPOM',
                            activity: 'In Transit - Shipment picked up',
                            location: 'Palwal_NewColony_D (Haryana)',
                            'sr-status': '42',
                        },
                        {
                            date: '2021-12-23 14:19:37',
                            status: 'FMPUR-101',
                            activity: 'Manifested - Pickup scheduled',
                            location: 'Palwal_NewColony_D (Haryana)',
                            'sr-status': 'NA',
                        },
                        {
                            date: '2021-12-23 14:19:34',
                            status: 'X-UCI',
                            activity: 'Manifested - Consignment Manifested',
                            location: 'Palwal_NewColony_D (Haryana)',
                            'sr-status': '5',
                        },
                    ],
                    track_url: 'https://shiprocket.co//tracking/1091188857722',
                    etd: '2021-12-28 10:19:35',
                },
            },
        ])
    } catch (error) {
        console.error('Dummy shipment tracking error:', error)

        return Response.json(
            { message: 'Unable to retrieve shipment tracking information.' },
            { status: 500 },
        )
    }
}