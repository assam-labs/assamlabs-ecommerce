import { headers } from 'next/headers'
import { getPayload } from 'payload'

import config from '@payload-config'

export async function POST(request: Request) {
    try {
        const payload = await getPayload({ config })

        // Authenticate the current user
        const { user } = await payload.auth({
            headers: await headers(),
        })

        if (!user) {
            return Response.json(
                {
                    message: 'You must be logged in to submit a review.',
                },
                { status: 401 },
            )
        }

        const body = await request.json()

        const { product, rating, title, content } = body

        // Validate required fields
        if (!product || rating === undefined || !title || !content) {
            return Response.json(
                {
                    message: 'Product, rating, title, and content are required.',
                },
                { status: 400 },
            )
        }

        // Validate rating
        const numericRating = Number(rating)

        if (
            !Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return Response.json(
                {
                    message: 'Rating must be a whole number between 1 and 5.',
                },
                { status: 400 },
            )
        }

        // Verify that the product exists
        const productExists = await payload.findByID({
            collection: 'products',
            id: product,
            depth: 0,
        })

        if (!productExists) {
            return Response.json(
                {
                    message: 'Product not found.',
                },
                { status: 404 },
            )
        }

        // Check whether this user has already reviewed this product
        const existingReview = await payload.find({
            collection: 'reviews',
            where: {
                and: [
                    {
                        product: {
                            equals: product,
                        },
                    },
                    {
                        customer: {
                            equals: user.id,
                        },
                    },
                ],
            },
            limit: 1,
            depth: 0,
        })

        if (existingReview.totalDocs > 0) {
            return Response.json(
                {
                    message: 'You have already reviewed this product.',
                },
                { status: 409 },
            )
        }

        // Create the review
        const review = await payload.create({
            collection: 'reviews',
            data: {
                product,
                customer: user.id,
                rating: numericRating,
                title: String(title).trim(),
                content: String(content).trim(),
                status: 'pending',
            },
        })

        return Response.json(
            {
                message: 'Review submitted successfully.',
                review,
            },
            { status: 201 },
        )
    } catch (error) {
        console.error('Review submission error:', error)

        return Response.json(
            {
                message: 'Unable to submit review.',
            },
            { status: 500 },
        )
    }
}