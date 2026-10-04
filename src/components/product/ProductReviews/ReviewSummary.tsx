import { StarRating } from './StarRating'

type Review = {
  rating: number
}

type ReviewSummaryProps = {
  reviews: Review[]
}

export function ReviewSummary({ reviews }: ReviewSummaryProps) {
  const total = reviews.length

  if (!total) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="text-xl font-semibold text-foreground">Customer Reviews</h2>

        <p className="mt-2 text-sm text-muted-foreground">
          No reviews yet. Be the first to review this product.
        </p>
      </div>
    )
  }

  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0)
  const average = totalRating / total

  const distribution = [5, 4, 3, 2, 1].map((rating) => {
    const count = reviews.filter((review) => review.rating === rating).length

    return {
      rating,
      count,
      percentage: (count / total) * 100,
    }
  })

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="grid gap-8 md:grid-cols-[180px_1fr] md:items-center">
        <div className="flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-bold tracking-tight text-foreground">
            {average.toFixed(1)}
          </span>

          <StarRating value={Math.round(average)} size="md" />

          <p className="mt-2 text-sm text-muted-foreground">
            Based on {total} {total === 1 ? 'review' : 'reviews'}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {distribution.map(({ rating, count, percentage }) => (
            <div key={rating} className="grid grid-cols-[20px_1fr_40px] items-center gap-3 text-sm">
              <span className="text-muted-foreground">{rating}</span>

              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <span className="text-right text-xs text-muted-foreground">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
