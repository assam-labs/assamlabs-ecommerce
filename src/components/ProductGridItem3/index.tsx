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

  const discount = product.discountPercentage || 20

  const originalPrice =
    typeof price === 'number' ? Math.round(price / 100 / (1 - discount / 100)) : null

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-lg border border-border bg-muted">
        {/* Product image */}
        <div className="relative aspect-square w-full">
          {image && (
            <Media
              resource={image}
              className="absolute inset-0 w-full"
              imgClassName="h-full w-full object-contain p-4 transition-transform duration-700 ease-out group-hover:scale-105 sm:p-6 md:p-8"
              width={800}
              height={800}
            />
          )}
        </div>

        {/* Product information */}
        <div className="flex h-[76px] items-start justify-between gap-2 p-3 sm:h-[88px] sm:gap-3 sm:p-4">
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 min-h-[40px] text-sm font-medium leading-snug text-foreground sm:min-h-[44px] sm:text-base">
              {title}
            </h3>

            {/* Discount */}
            <span className="mt-1 inline-block text-xs text-muted-foreground">{discount}% OFF</span>
          </div>

          {/* Price */}
          {typeof price === 'number' && (
            <div className="shrink-0 text-right">
              <div className="text-sm font-semibold text-foreground sm:text-base">
                <Price amount={price} currencyCode="INR" />
              </div>

              {originalPrice !== null && (
                <div className="text-[10px] text-muted-foreground line-through sm:text-xs">
                  ₹{originalPrice}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
