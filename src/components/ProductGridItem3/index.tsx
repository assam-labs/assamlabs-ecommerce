import type { Product } from '@/payload-types'

import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import Link from 'next/link'
import React from 'react'

type Props = {
  product: Partial<Product>
}

export const ProductGridItem3: React.FC<Props> = ({ product }) => {
  const { gallery, priceInINR, title } = product

  let price = priceInINR

  const variants = product.variants?.docs

  if (variants?.length) {
    const variant = variants[0]

    if (variant && typeof variant === 'object' && typeof variant.priceInINR === 'number') {
      price = variant.priceInINR
    }
  }

  const image =
    gallery?.[0]?.image && typeof gallery[0].image !== 'string' ? gallery[0].image : null

  const discount = 20

  // Calculates a clean Rupee integer (e.g., 222)
  const originalPrice =
    typeof price === 'number' ? Math.round(price / 100 / (1 - discount / 100)) : null

  return (
    <Link href={`/products/${product.slug}`} className="group block h-full">
      <div className="relative aspect-square h-full overflow-hidden rounded-lg border border-border bg-muted">
        {/* Product image */}
        {image && (
          <Media
            resource={image}
            className="absolute inset-0 h-full w-full"
            imgClassName="h-full w-full object-contain p-4 sm:p-6 md:p-8 transition-transform duration-700 ease-out group-hover:scale-105"
            width={800}
            height={800}
          />
        )}

        {/* Discount */}
        <div className="absolute left-3 top-3 z-10 sm:left-4 sm:top-4">
          <span className="inline-flex -rotate-2 rounded-md border border-border bg-background px-2.5 py-1.5 text-[11px] font-bold text-foreground shadow-sm sm:px-3 sm:text-xs">
            {discount}% OFF
          </span>
        </div>

        {/* Product information */}
        <div className="absolute inset-x-3 bottom-3 z-10 sm:inset-x-4 sm:bottom-4">
          <div className="flex items-end gap-2 sm:gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 h-px w-6 bg-foreground transition-all duration-300 group-hover:w-10 sm:mb-2 sm:w-8 sm:group-hover:w-14" />

              <h3 className="line-clamp-2 text-xs font-medium leading-snug text-foreground sm:text-sm md:text-base">
                {title}
              </h3>
            </div>

            {typeof price === 'number' && originalPrice !== null && (
              <div className="shrink-0 rounded-md border border-border bg-background px-2 py-1.5 text-right shadow-sm sm:rounded-lg sm:px-3 sm:py-2">
                <div className="text-sm font-bold leading-none text-foreground sm:text-base">
                  <Price amount={price} currencyCode="INR" />
                </div>

                <div className="mt-0.5 text-[9px] text-muted-foreground line-through sm:mt-1 sm:text-[11px]">
                  ₹{originalPrice}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Hover action */}
        <div className="absolute bottom-3 right-3 z-20 hidden h-9 w-9 translate-x-2 items-center justify-center rounded-full border border-border bg-background text-sm opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:flex sm:bottom-4 sm:right-4">
          ↗
        </div>
      </div>
    </Link>
  )
}
