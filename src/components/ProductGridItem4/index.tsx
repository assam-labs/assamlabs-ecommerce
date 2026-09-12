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

type Props = {
  product: Product
}

export const ProductGridItem4: React.FC<Props> = ({ product }) => {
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
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Link href={`/products/${product.slug}`} className="block h-full">
          {image && (
            <Media
              resource={image}
              className="h-full w-full"
              imgClassName="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
              width={800}
              height={800}
            />
          )}
        </Link>

        {/* Wishlist */}
        <button
          type="button"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={isWishlisted}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            setIsWishlisted((value) => !value)
          }}
          className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background/90 shadow-sm backdrop-blur transition hover:scale-105"
        >
          <Heart className="h-4 w-4" fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Details */}
      <div className="p-3">
        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 text-sm font-medium leading-snug transition-colors group-hover:text-primary">
            {title}
          </h3>
        </Link>

        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="text-base font-bold tracking-tight">
            <Price amount={typeof price === 'number' ? price : 0} currencyCode="INR" />
          </div>

          <button
            type="button"
            disabled={disabled || isAddingToCart}
            onClick={handleAddToCart}
            aria-label="Add to cart"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-primary text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
