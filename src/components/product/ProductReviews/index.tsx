import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { ReviewForm } from './ReviewForm'
import { ReviewList } from './ReviewList'
import { ReviewSummary } from './ReviewSummary'

type ProductReviewsProps = {
  productId: number
}
type Review = {
  id: string
  rating: number
  title: string
  content: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  customer?: {
    id: string
    name?: string | null
    email?: string | null
  } | null
}

export async function ProductReviews({ productId }: ProductReviewsProps) {
  const payload = await getPayload({
    config: configPromise,
  })

  const { docs } = await payload.find({
    collection: 'reviews',
    depth: 1,
    limit: 50,
    pagination: false,
    overrideAccess: true,
    sort: '-createdAt',
    where: {
      and: [
        {
          product: {
            equals: productId,
          },
        },
        {
          status: {
            equals: 'approved',
          },
        },
      ],
    },
  })

  const reviews = docs as unknown as Review[]

  return (
    <section className="container py-12">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Customer Reviews</h2>

        <p className="mt-2 text-muted-foreground">
          See what customers are saying about this product.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-8">
          <ReviewSummary reviews={reviews} />

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-foreground">Reviews</h3>

              <p className="mt-1 text-sm text-muted-foreground">
                {reviews.length
                  ? `${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}`
                  : 'No reviews yet'}
              </p>
            </div>

            <ReviewList reviews={reviews} />
          </div>
        </div>

        <div>
          <ReviewForm productId={productId} />
        </div>
      </div>
    </section>
  )
}
