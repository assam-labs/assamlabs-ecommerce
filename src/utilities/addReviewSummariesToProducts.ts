import type { Product } from '@/payload-types'
import { getProductReviewSummary } from '@/utilities/getProductReviewSummary'

type ProductWithId = Partial<Product> & {
    id: number
}

export type ProductWithReviewSummary<T extends ProductWithId = Product> = T & {
    reviewSummary: {
        average: number
        total: number
    }
}

export async function addReviewSummariesToProducts<T extends ProductWithId>(
    products: T[],
): Promise<ProductWithReviewSummary<T>[]> {
    return Promise.all(
        products.map(async (product) => {
            const reviewSummary = await getProductReviewSummary(product.id)

            return {
                ...product,
                reviewSummary,
            }
        }),
    )
}