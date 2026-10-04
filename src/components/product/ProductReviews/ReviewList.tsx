import { ReviewCard } from './ReviewCard'

type Review = {
  id: string
  rating: number
  title: string
  content: string
  createdAt: string
  customer?: {
    id: string
    name?: string | null
    email?: string | null
  } | null
}

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-muted-foreground">No reviews have been published yet.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {reviews.map((review) => (
        <ReviewCard key={review.id} review={review} />
      ))}
    </div>
  )
}
