'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useState } from 'react'
import { toast } from 'sonner'

import { StarRating } from './StarRating'

type ReviewFormProps = {
  productId: number
}

export function ReviewForm({ productId }: ReviewFormProps) {
  const [rating, setRating] = useState(0)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!rating) {
      toast.error('Please select a rating.')
      return
    }

    if (!title.trim()) {
      toast.error('Please enter a review title.')
      return
    }

    if (!content.trim()) {
      toast.error('Please write your review.')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/reviews/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product: productId,
          rating,
          title: title.trim(),
          content: content.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data?.message || 'Unable to submit review.')
      }

      toast.success('Review submitted. It will appear after it has been approved.')

      setRating(0)
      setTitle('')
      setContent('')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to submit review. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-foreground">Write a Review</h3>

        <p className="mt-1 text-sm text-muted-foreground">
          Share your experience with this product.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-foreground">Your Rating</label>

          <StarRating value={rating} size="lg" interactive onChange={setRating} />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="review-title" className="text-sm font-medium">
            Review Title
          </label>

          <Input
            id="review-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Summarize your experience"
            maxLength={120}
            disabled={isSubmitting}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="review-content" className="text-sm font-medium">
            Your Review
          </label>

          <Textarea
            id="review-content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="What did you like or dislike about this product?"
            rows={5}
            maxLength={2000}
            disabled={isSubmitting}
          />
        </div>

        <div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Review'}
          </Button>
        </div>
      </form>
    </div>
  )
}
