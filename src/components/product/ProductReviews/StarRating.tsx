'use client'

import { Star } from 'lucide-react'

type StarRatingProps = {
  value: number
  size?: 'sm' | 'md' | 'lg'
  interactive?: boolean
  onChange?: (value: number) => void
}

const sizes = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
}

export function StarRating({ value, size = 'md', interactive = false, onChange }: StarRatingProps) {
  return (
    <div
      className="flex items-center gap-0.5"
      role={interactive ? 'radiogroup' : undefined}
      aria-label={interactive ? 'Rating' : `${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value

        if (interactive) {
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange?.(star)}
              className="rounded-sm p-0.5 transition-transform hover:scale-110"
              aria-label={`${star} star${star > 1 ? 's' : ''}`}
              role="radio"
              aria-checked={value === star}
            >
              <Star
                className={`${sizes[size]} ${
                  filled ? 'fill-primary text-primary' : 'text-muted-foreground'
                }`}
              />
            </button>
          )
        }

        return (
          <Star
            key={star}
            className={`${sizes[size]} ${
              filled ? 'fill-primary text-primary' : 'text-muted-foreground/40'
            }`}
          />
        )
      })}
    </div>
  )
}
