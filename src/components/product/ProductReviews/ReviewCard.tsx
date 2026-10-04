import { StarRating } from './StarRating'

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
    googlePicture?: string | null
  } | null
}

function getCustomerName(customer?: Review['customer']) {
  if (!customer) return 'Customer'

  if (customer.name?.trim()) {
    return customer.name.trim()
  }

  if (customer.email) {
    return customer.email.split('@')[0]
  }

  return 'Customer'
}

export function ReviewCard({ review }: { review: Review }) {
  const customerName = getCustomerName(review.customer)

  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(review.createdAt))

  return (
    <article className="border-b border-border py-6 first:pt-0 last:border-b-0">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-3">
            {review.customer?.googlePicture ? (
              <img
                src={review.customer.googlePicture}
                alt={customerName}
                className="h-9 w-9 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {customerName.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{customerName}</p>

              <p className="text-xs text-muted-foreground">{formattedDate}</p>
            </div>
          </div>
        </div>

        <StarRating value={review.rating} size="sm" />
      </div>

      <div className="mt-4">
        <h3 className="font-semibold text-foreground">{review.title}</h3>

        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">
          {review.content}
        </p>
      </div>
    </article>
  )
}
