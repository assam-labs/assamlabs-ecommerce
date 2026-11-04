import { NextResponse } from 'next/server'
import Razorpay from 'razorpay'

export const runtime = 'nodejs'

export async function POST() {
    // This endpoint is only for local development.
    if (process.env.NODE_ENV !== 'development') {
        return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const key_id = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    const key_secret = process.env.RAZORPAY_KEY_SECRET

    if (!key_id || !key_secret) {
        return NextResponse.json(
            { error: 'Razorpay test credentials are missing.' },
            { status: 500 },
        )
    }

    try {
        const razorpay = new Razorpay({ key_id, key_secret })

        const order = await razorpay.orders.create({
            amount: 100, // ₹1.00 in paise
            currency: 'INR',
            receipt: `test_${Date.now()}`,
        })

        return NextResponse.json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
        })
    } catch (error) {
        console.error('Razorpay test order creation failed:', error)

        return NextResponse.json(
            { error: 'Failed to create Razorpay test order.' },
            { status: 500 },
        )
    }
}