'use client'

import { Price } from '@/components/Price'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { ShoppingCart } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useMemo, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Product } from '@/payload-types'
import { DeleteItemButton } from './DeleteItemButton'
import { EditItemQuantityButton } from './EditItemQuantityButton'
import { OpenCartButton } from './OpenCart'

export function CartModal({ autoOpenCart = true }: { autoOpenCart?: boolean } = {}) {
  const { cart } = useCart()
  const [isOpen, setIsOpen] = useState(false)

  const pathname = usePathname()

  const isInitialCartLoad = useRef(true)
  const prevQuantity = useRef(0)

  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  useEffect(() => {
    const handleOpenCart = () => setIsOpen(true)

    window.addEventListener('open-cart-modal', handleOpenCart)

    return () => {
      window.removeEventListener('open-cart-modal', handleOpenCart)
    }
  }, [])

  const totalQuantity = useMemo(() => {
    if (!cart || !cart.items || !cart.items.length) return undefined

    return cart.items.reduce((quantity, item) => (item.quantity || 0) + quantity, 0)
  }, [cart])

  useEffect(() => {
    const currentQty = totalQuantity || 0

    if (isInitialCartLoad.current) {
      if (cart) {
        isInitialCartLoad.current = false
        prevQuantity.current = currentQty
      }
      return
    }

    if (autoOpenCart && currentQty > prevQuantity.current) {
      setIsOpen(true)
    }

    prevQuantity.current = currentQty
  }, [cart, totalQuantity, autoOpenCart])

  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger asChild>
        <OpenCartButton quantity={isMounted ? totalQuantity : undefined} />
      </SheetTrigger>

      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        {/* Header */}
        <SheetHeader className="border-b border-border px-5 py-4 text-left sm:px-6">
          <SheetTitle className="text-lg">My Cart</SheetTitle>
          <SheetDescription className="text-xs">
            Manage your cart and review your items.
          </SheetDescription>
        </SheetHeader>

        {!cart || cart?.items?.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingCart className="h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-semibold">Your cart is empty.</p>
            <p className="text-sm text-muted-foreground">Add some items to get started.</p>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Cart Items */}
            <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto px-4 sm:px-5">
              {cart?.items?.map((item, i) => {
                const product = item.product
                const variant = item.variant

                if (typeof product !== 'object' || !item || !product || !product.slug)
                  return <React.Fragment key={i} />

                const metaImage =
                  product.meta?.image && typeof product.meta?.image === 'object'
                    ? product.meta.image
                    : undefined

                const firstGalleryImage =
                  typeof product.gallery?.[0]?.image === 'object'
                    ? product.gallery?.[0]?.image
                    : undefined

                let image = firstGalleryImage || metaImage
                let price = product.priceInINR

                const isVariant = Boolean(variant) && typeof variant === 'object'

                if (isVariant) {
                  price = variant?.priceInINR

                  const imageVariant = product.gallery?.find((galleryItem) => {
                    if (!galleryItem.variantOption) return false

                    const variantOptionID =
                      typeof galleryItem.variantOption === 'object'
                        ? galleryItem.variantOption.id
                        : galleryItem.variantOption

                    return variant?.options?.some((option) => {
                      if (typeof option === 'object') return option.id === variantOptionID
                      return option === variantOptionID
                    })
                  })

                  if (imageVariant && typeof imageVariant.image === 'object') {
                    image = imageVariant.image
                  }
                }

                return (
                  <li key={i} className="py-3.5 sm:py-4">
                    <div className="flex gap-3">
                      {/* Product Image */}
                      <Link
                        href={`/products/${(item.product as Product).slug}`}
                        className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-md border border-border bg-muted sm:h-20 sm:w-20"
                      >
                        {image?.url && (
                          <Image
                            alt={image.alt || product.title || ''}
                            className="h-full w-full object-cover"
                            height={160}
                            src={image.url}
                            width={160}
                          />
                        )}
                      </Link>

                      {/* Product Details */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <Link
                              href={`/products/${(item.product as Product).slug}`}
                              className="line-clamp-2 text-sm font-medium leading-snug text-foreground hover:text-primary"
                            >
                              {product.title}
                            </Link>

                            {isVariant && variant && (
                              <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                                {variant.options
                                  ?.map((option) => {
                                    if (typeof option === 'object') return option.label
                                    return null
                                  })
                                  .filter(Boolean)
                                  .join(', ')}
                              </p>
                            )}
                          </div>

                          {/* Delete */}
                          <div className="shrink-0">
                            <DeleteItemButton item={item} />
                          </div>
                        </div>

                        {/* Price and Quantity */}
                        <div className="flex items-center justify-between gap-2">
                          {typeof price === 'number' && (
                            <Price
                              amount={price}
                              className="text-sm font-semibold text-foreground"
                            />
                          )}

                          <div className="flex h-8 items-center rounded-md border border-border">
                            <EditItemQuantityButton item={item} type="minus" />

                            <span className="w-6 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>

                            <EditItemQuantityButton item={item} type="plus" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            {/* Checkout Summary */}
            <div className="shrink-0 border-t border-border bg-background px-5 pb-5 pt-4 sm:px-6">
              {typeof cart?.subtotal === 'number' && (
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Subtotal</p>

                  <Price
                    amount={cart.subtotal}
                    className="text-base font-semibold text-foreground"
                  />
                </div>
              )}

              <Button asChild className="h-11 w-full">
                <Link href="/checkout">Proceed to Checkout</Link>
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
