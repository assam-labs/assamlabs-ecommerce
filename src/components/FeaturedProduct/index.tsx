'use client'

import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import type { Product, Variant } from '@/payload-types'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { ArrowRight, Heart, ShoppingCart, Star } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import React, { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'

type ProductWithReviewSummary = Product & {
  reviewSummary?: {
    average: number
    total: number
  }
}

type Props = {
  product: ProductWithReviewSummary
  eyebrow?: string | null
  showRating?: boolean | null
  showDescription?: boolean | null
  showDiscount?: boolean | null
  showWishlist?: boolean | null
  showViewProduct?: boolean | null
  buttonLabel?: string | null
}

export const FeaturedProduct: React.FC<Props> = ({
  product,
  eyebrow = 'Featured Product',
  showRating = true,
  showDescription = true,
  showDiscount = true,
  showWishlist = true,
  showViewProduct = true,
  buttonLabel = 'Add to Cart',
}) => {
  const { addItem, cart } = useCart()
  const searchParams = useSearchParams()

  const [isWishlisted, setIsWishlisted] = useState(false)
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  const variants = product.variants?.docs || []

  let price = product.priceInINR

  if (variants.length) {
    const firstVariant = variants[0]

    if (
      firstVariant &&
      typeof firstVariant === 'object' &&
      typeof firstVariant.priceInINR === 'number'
    ) {
      price = firstVariant.priceInINR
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
    product.gallery?.[0]?.image && typeof product.gallery[0].image !== 'string'
      ? product.gallery[0].image
      : null

  const discount = 20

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
      if (!selectedVariant) return true
      if (selectedVariant.inventory === 0) return true
    } else if (product.inventory === 0) {
      return true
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
    <section className="container">
      <div className="grid overflow-hidden rounded-lg border border-border bg-card lg:grid-cols-2">
        {/* Product Image */}
        <div className="relative min-h-[420px] overflow-hidden bg-muted lg:min-h-[600px]">
          {image && (
            <Link href={`/products/${product.slug}`} className="group block h-full">
              <Media
                resource={image}
                className="h-full w-full"
                imgClassName="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                width={1200}
                height={1200}
              />
            </Link>
          )}

          {showDiscount && (
            <div className="absolute left-6 top-6">
              <span className="inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm">
                {discount}% OFF
              </span>
            </div>
          )}

          {showWishlist && (
            <button
              type="button"
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={isWishlisted}
              onClick={(event) => {
                event.preventDefault()
                event.stopPropagation()
                setIsWishlisted((value) => !value)
              }}
              className="absolute right-6 top-6 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-background/90 shadow-sm backdrop-blur transition-transform hover:scale-105"
            >
              <Heart className="h-5 w-5" fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>

        {/* Product Details */}
        <div className="flex flex-col justify-center p-7 md:p-10 lg:p-14">
          {eyebrow && (
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              {eyebrow}
            </p>
          )}

          {showRating && reviewCount > 0 && (
            <div className="mb-5 flex items-center gap-2">
              <div
                className="flex items-center gap-0.5"
                aria-label={`${rating.toFixed(1)} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, index) => {
                  const starNumber = index + 1
                  const filled = starNumber <= Math.round(rating)

                  return (
                    <Star
                      key={starNumber}
                      className={`h-4 w-4 ${filled ? 'text-primary' : 'text-muted-foreground/30'}`}
                      fill={filled ? 'currentColor' : 'none'}
                    />
                  )
                })}
              </div>

              <span className="text-sm text-muted-foreground">
                {rating.toFixed(1)} ({reviewCount})
              </span>
            </div>
          )}

          {showRating && reviewCount === 0 && (
            <div className="mb-5 text-sm text-muted-foreground">No reviews yet</div>
          )}

          <Link href={`/products/${product.slug}`} className="group">
            <h2 className="max-w-xl text-3xl font-semibold tracking-tight transition-colors group-hover:text-primary md:text-4xl lg:text-5xl">
              {product.title}
            </h2>
          </Link>

          {showDescription && product.meta?.description && (
            <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
              {product.meta.description}
            </p>
          )}

          {typeof price === 'number' && originalPrice !== null && (
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="text-2xl font-bold tracking-tight md:text-3xl">
                <Price amount={price} currencyCode="INR" />
              </span>

              {showDiscount && (
                <span className="text-base text-muted-foreground line-through">
                  ₹{originalPrice}
                </span>
              )}
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={disabled || isAddingToCart}
              onClick={handleAddToCart}
              className="flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
            >
              <ShoppingCart className="h-4 w-4" />
              {isAddingToCart ? 'Adding...' : buttonLabel}
            </button>

            {showViewProduct && (
              <Link
                href={`/products/${product.slug}`}
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border px-6 text-sm font-semibold transition-colors hover:bg-muted"
              >
                View Product
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
