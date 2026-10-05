import { sql } from '@payloadcms/db-postgres/drizzle'
import { getPayload } from 'payload'

import { reviews } from '@/payload-generated-schema'
import config from '@payload-config'

export type ReviewSummary = {
    average: number
    total: number
}

export async function getProductReviewSummary(
    productId: number,
): Promise<ReviewSummary> {
    const payload = await getPayload({ config })

    const result = await payload.db.drizzle
        .select({
            average: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
            total: sql<number>`COUNT(*)`,
        })
        .from(reviews)
        .where(
            sql`${reviews.product} = ${productId} AND ${reviews.status} = 'approved'`,
        )

    return {
        average: Number(result[0]?.average ?? 0),
        total: Number(result[0]?.total ?? 0),
    }
}