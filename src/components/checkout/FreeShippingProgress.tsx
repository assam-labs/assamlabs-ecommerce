import { Price } from '@/components/Price'
import React from 'react'

interface FreeShippingProgressProps {
  subtotal: number
  threshold: number
}

export const FreeShippingProgress: React.FC<FreeShippingProgressProps> = ({
  subtotal,
  threshold,
}) => {
  if (threshold <= 0) return null

  const thresholdInPaise = threshold * 100

  const progress = Math.min(Math.max((subtotal / thresholdInPaise) * 100, 0), 100)

  const remaining = Math.max(thresholdInPaise - subtotal, 0)
  const unlocked = remaining === 0

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">
          {unlocked ? 'Free shipping unlocked!' : 'Unlock free shipping'}
        </p>

        <span className="text-xs font-medium text-muted-foreground">{Math.round(progress)}%</span>
      </div>

      <div className="mb-3 text-sm text-muted-foreground">
        {unlocked ? (
          'You qualify for free shipping. Enjoy your purchase!'
        ) : (
          <>
            Add <Price amount={remaining} className="inline font-semibold text-foreground" /> more
            to unlock free shipping.
          </>
        )}
      </div>

      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label="Free shipping progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>
          <Price amount={subtotal} />
        </span>

        <span>
          <Price amount={thresholdInPaise} />
        </span>
      </div>
    </div>
  )
}
