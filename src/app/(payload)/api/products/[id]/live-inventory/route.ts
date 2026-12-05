
import configPromise from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

type RouteContext = {
    params: Promise<{ id: string }>
}

export async function GET(
    _request: NextRequest,
    { params }: RouteContext,
) {
    try {
        const { id } = await params

        if (!id) {
            return NextResponse.json(
                { error: 'Product ID is required.' },
                { status: 400 },
            )
        }

        const payload = await getPayload({ config: configPromise })

        const product = await payload.findByID({
            collection: 'products',
            id,
            depth: 0,
            draft: false,
            overrideAccess: false,
            user: undefined,
        })

        return NextResponse.json(
            { inventory: product.inventory ?? 0 },
            {
                headers: {
                    'Cache-Control': 'no-store, no-cache, must-revalidate',
                },
            },
        )
    } catch (error) {
        console.error('Live inventory fetch failed:', error)

        return NextResponse.json(
            { error: 'Unable to fetch live inventory.' },
            { status: 500 },
        )
    }
}
