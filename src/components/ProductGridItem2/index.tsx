'use client'

import type { Product, Variant } from '@/payload-types'

import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Heart, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import React, { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'

type ProductWithReviewSummary = Partial<Product> & {
  id: number
  reviewSummary?: {
    average: number
    total: number
  }
}
type Props = {
  product: ProductWithReviewSummary
}

export const ProductGridItem2: React.FC<Props> = ({ product }) => {
  const { gallery, priceInINR, title } = product

  const [isWishlisted, setIsWishlisted] = useState(false)

  const { addItem, cart } = useCart()
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const searchParams = useSearchParams()

  let price = priceInINR

  const variants = product.variants?.docs || []

  if (variants.length) {
    const variant = variants[0]

    if (variant && typeof variant === 'object' && typeof variant.priceInINR === 'number') {
      price = variant.priceInINR
    }
  }

  const selectedVariant = useMemo<Variant | undefined>(() => {
    if (product.enableVariants && variants.length) {
      const variantId = searchParams.get('variant')

      const validVariant = variants.find((variant) => {
        if (typeof variant === 'object') {
          return String(variant.id) === variantId
        }

        return String(variant) === variantId
      })

      if (validVariant && typeof validVariant === 'object') {
        return validVariant as Variant
      }
    }

    return undefined
  }, [product.enableVariants, searchParams, variants])

  const image =
    gallery?.[0]?.image && typeof gallery[0].image !== 'string' ? gallery[0].image : null

  const discount = product.discountPercentage || 20

  const originalPrice =
    typeof price === 'number' ? Math.round(price / 100 / (1 - discount / 100)) : null

  const rating = product.reviewSummary?.average ?? 0
  const reviewCount = product.reviewSummary?.total ?? 0

  const disabled = useMemo(() => {
    const existingItem = cart?.items?.find((item) => {
      const productID = typeof item.product === 'object' ? item.product?.id : item.product

      const variantID = item.variant
        ? typeof item.variant === 'object'
          ? item.variant?.id
          : item.variant
        : undefined

      if (productID === product.id) {
        if (product.enableVariants) {
          return variantID === selectedVariant?.id
        }

        return true
      }

      return false
    })

    if (existingItem) {
      const existingQuantity = existingItem.quantity

      if (product.enableVariants) {
        return existingQuantity >= (selectedVariant?.inventory || 0)
      }

      return existingQuantity >= (product.inventory || 0)
    }

    if (product.enableVariants) {
      if (!selectedVariant) {
        return true
      }

      if (selectedVariant.inventory === 0) {
        return true
      }
    } else {
      if (product.inventory === 0) {
        return true
      }
    }

    return false
  }, [selectedVariant, cart?.items, product])

  const handleAddToCart = useCallback(
    async (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()
      event.stopPropagation()

      if (disabled || isAddingToCart) return

      setIsAddingToCart(true)

      try {
        await addItem({
          product: product.id,
          variant: selectedVariant?.id ?? undefined,
        })

        toast.success('Item added to cart.')
      } finally {
        setIsAddingToCart(false)
      }
    },
    [addItem, product.id, selectedVariant, disabled, isAddingToCart],
  )

  return (
    <div className="group overflow-hidden rounded-lg border border-border bg-card">
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {image && (
            <Media
              resource={image}
              className="h-full w-full"
              imgClassName="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              width={800}
              height={800}
            />
          )}

          {/* Top controls */}
          <div className="absolute inset-x-3 top-3 flex items-center">
            <span className="hidden h-7 items-center rounded-full bg-primary px-2.5 text-[10px] font-semibold leading-none text-primary-foreground shadow-sm sm:inline-flex">
              {discount}% OFF
            </span>

            <button
              type="button"
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={isWishlisted}
              onClick={(event) => {
                event.preventDefault()
                event.stopPropagation()
                setIsWishlisted((value) => !value)
              }}
              className="ml-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background/90 shadow-sm backdrop-blur transition-all hover:scale-105"
            >
              <Heart
                className="h-4 w-4 transition-all"
                fill={isWishlisted ? 'currentColor' : 'none'}
              />
            </button>
          </div>
        </div>
      </Link>

      {/* Product details */}
      <div className="p-4 md:p-5">
        {/* Rating */}
        <div className="mb-2 flex items-center gap-2">
          {reviewCount > 0 ? (
            <>
              <div
                className="flex items-center gap-0.5 text-sm"
                aria-label={`${rating.toFixed(1)} out of 5 stars`}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={
                      star <= Math.round(rating) ? 'text-primary' : 'text-muted-foreground/30'
                    }
                  >
                    ★
                  </span>
                ))}
              </div>

              <span className="text-xs text-muted-foreground">
                {rating.toFixed(1)} ({reviewCount})
              </span>
            </>
          ) : (
            <span className="text-xs text-muted-foreground">No reviews yet</span>
          )}
        </div>

        {/* Title */}
        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 min-h-[2.75rem] text-sm font-medium leading-snug transition-colors group-hover:text-primary md:text-base">
            {title}
          </h3>
        </Link>

        {/* Price */}
        {typeof price === 'number' && originalPrice !== null && (
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-lg font-bold tracking-tight">
              <Price amount={price} currencyCode="INR" />
            </span>

            <span className="text-sm text-muted-foreground line-through">₹{originalPrice}</span>
          </div>
        )}

        {/* Add to cart */}
        <button
          type="button"
          disabled={disabled || isAddingToCart}
          onClick={handleAddToCart}
          className="mt-4 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingCart className="h-4 w-4" />

          {isAddingToCart ? 'Adding...' : 'Add to Cart'}
        </button>
      </div>
    </div>
  )
}
