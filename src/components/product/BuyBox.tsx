'use client'

import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Product, Variant } from '@/payload-types'
import type { ReviewSummary } from '@/utilities/getProductReviewSummary'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import {
  AlertCircle,
  Award,
  BadgeCheck,
  Banknote,
  CheckCircle,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Gem,
  Gift,
  Headphones,
  Headset,
  IndianRupee,
  Leaf,
  Loader2,
  Lock,
  MapPin,
  Medal,
  MessageCircle,
  Minus,
  Package,
  PackageCheck,
  Phone,
  Plane,
  Plus,
  Recycle,
  RefreshCw,
  Repeat,
  RotateCcw,
  Shield,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sprout,
  Star,
  Truck,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import Image from 'next/image'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React, { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'

const trustSignalIcons: Record<string, LucideIcon> = {
  // Protection
  shield: Shield,
  'shield-check': ShieldCheck,
  lock: Lock,
  'badge-check': BadgeCheck,

  // Shipping
  truck: Truck,
  package: Package,
  'package-check': PackageCheck,
  plane: Plane,
  clock: Clock,

  // Support
  support: Headphones,
  headphones: Headphones,
  headset: Headset,
  'message-circle': MessageCircle,
  phone: Phone,

  // Payments
  'credit-card': CreditCard,
  wallet: Wallet,
  banknote: Banknote,
  'indian-rupee': IndianRupee,

  // Quality
  award: Award,
  medal: Medal,
  gem: Gem,
  star: Star,
  'check-circle': CheckCircle,

  // Returns
  'refresh-cw': RefreshCw,
  'rotate-ccw': RotateCcw,
  repeat: Repeat,

  // Shopping
  'shopping-bag': ShoppingBag,
  'shopping-cart': ShoppingCart,
  gift: Gift,

  // Sustainability
  leaf: Leaf,
  recycle: Recycle,
  sprout: Sprout,
}

export function BuyBox({
  product,
  reviewSummary,
}: {
  product: Product
  reviewSummary: ReviewSummary
}) {
  const { addItem, cart } = useCart()
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const [quantity, setQuantity] = useState(1)
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  const variants = product.variants?.docs || []

  //Delivery Estimate
  const [pincode, setPincode] = useState('')
  const [isCheckingDelivery, setIsCheckingDelivery] = useState(false)
  const [deliveryResult, setDeliveryResult] = useState<{
    available: boolean
    estimatedDelivery?: string | null
    estimatedDeliveryDays?: string | number | null
    message?: string
  } | null>(null)

  // 1. Resolve active variant from URL params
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

  // 2. Extract all unique variant options available for this product
  const allAvailableOptions = useMemo(() => {
    const opts = new Map()
    variants.forEach((v) => {
      if (typeof v !== 'object' || !v.options) return
      v.options.forEach((opt) => {
        if (typeof opt === 'object') {
          opts.set(opt.id, opt)
        }
      })
    })
    return Array.from(opts.values())
  }, [variants])

  //Dellivery estimate handler
  const handleCheckDelivery = async () => {
    if (!/^\d{6}$/.test(pincode)) {
      toast.error('Enter a valid 6-digit PIN code')
      return
    }

    setIsCheckingDelivery(true)
    setDeliveryResult(null)

    try {
      const response = await fetch('/api/shipping/serviceability', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          destinationPincode: pincode,
          productId: product.id,
          variantId: selectedVariant?.id ?? null,
          quantity,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to check delivery')
      }

      setDeliveryResult(data)
    } catch (error) {
      console.error('[Delivery Check Error]', error)
      toast.error('Unable to check delivery')
    } finally {
      setIsCheckingDelivery(false)
    }
  }

  // 3. Handle Variant Option Selection Logic
  const handleOptionSelect = useCallback(
    (optionId: string, typeId: string) => {
      let currentOptionIds =
        selectedVariant?.options?.map((o) => (typeof o === 'object' ? o.id : o)) || []

      const optionsForThisType = allAvailableOptions
        .filter(
          (opt) =>
            (typeof opt.variantType === 'object' ? opt.variantType.id : opt.variantType) === typeId,
        )
        .map((o) => o.id)

      currentOptionIds = currentOptionIds.filter((id) => !optionsForThisType.includes(id))
      currentOptionIds.push(optionId)

      const perfectMatch = variants.find((v) => {
        if (typeof v !== 'object' || !v.options) return false
        const vOptIds = v.options.map((o) => (typeof o === 'object' ? o.id : o))
        return currentOptionIds.every((id) => vOptIds.includes(id))
      })

      if (perfectMatch && typeof perfectMatch === 'object') {
        router.replace(`${pathname}?variant=${perfectMatch.id}`, { scroll: false })
      } else {
        const fallbackVariant = variants.find((v) => {
          if (typeof v !== 'object' || !v.options) return false
          const vOptIds = v.options.map((o) => (typeof o === 'object' ? o.id : o))
          return vOptIds.includes(optionId)
        })
        if (fallbackVariant && typeof fallbackVariant === 'object') {
          router.replace(`${pathname}?variant=${fallbackVariant.id}`, { scroll: false })
        }
      }
    },
    [allAvailableOptions, pathname, router, selectedVariant, variants],
  )

  // 4. Resolve Pricing & Stock
  let activePrice = product.priceInINR
  if (selectedVariant && typeof selectedVariant.priceInINR === 'number') {
    activePrice = selectedVariant.priceInINR
  } else if (variants.length) {
    const firstVariant = variants[0]
    if (
      firstVariant &&
      typeof firstVariant === 'object' &&
      typeof firstVariant.priceInINR === 'number'
    ) {
      activePrice = firstVariant.priceInINR
    }
  }

  // Stock Calculation
  const existingCartQuantity = useMemo(() => {
    const items = cart?.items ?? []

    const existingItem = items.find((item) => {
      const productID = typeof item.product === 'object' ? item.product?.id : item.product

      const variantID = item.variant
        ? typeof item.variant === 'object'
          ? item.variant?.id
          : item.variant
        : undefined

      return (
        String(productID) === String(product.id) &&
        (product.enableVariants ? String(variantID) === String(selectedVariant?.id) : !variantID)
      )
    })

    return existingItem?.quantity ?? 0
  }, [cart?.items, product.id, product.enableVariants, selectedVariant?.id])

  const availableStock = useMemo(() => {
    if (product.enableVariants) {
      return selectedVariant?.inventory ?? 0
    }

    return product.inventory ?? 0
  }, [product.enableVariants, product.inventory, selectedVariant])

  const maxQuantity = Math.max(0, availableStock - existingCartQuantity)

  // 5. Strict Inventory Checking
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
      const existingQuantity = existingItem.quantity || 0
      if (product.enableVariants) {
        return existingQuantity + quantity > (selectedVariant?.inventory || 0)
      }
      return existingQuantity + quantity > (product.inventory || 0)
    }

    if (product.enableVariants) {
      if (!selectedVariant) return true
      if (selectedVariant.inventory === 0) return true
    } else {
      if (product.inventory === 0) return true
    }

    return false
  }, [selectedVariant, cart?.items, product, quantity])

  // 6. Handle Add to Cart (Looping for quantity)
  const handleAddToCart = useCallback(
    async (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()
      event.stopPropagation()

      if (disabled || isAddingToCart) return

      setIsAddingToCart(true)

      try {
        for (let i = 0; i < quantity; i++) {
          await addItem({
            product: product.id,
            variant: selectedVariant?.id ?? undefined,
          })
        }
      } finally {
        setIsAddingToCart(false)
      }
    },
    [addItem, product.id, selectedVariant, disabled, isAddingToCart, quantity],
  )

  const activeVariantTypeIds = product.variantTypes?.filter((vt) => typeof vt === 'object') || []

  return (
    <div className="flex flex-col gap-6">
      {/* Header Module */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const fillPercentage =
                Math.min(Math.max(reviewSummary.average - star + 1, 0), 1) * 100

              return (
                <div key={star} className="relative h-5 w-5">
                  <Star className="absolute inset-0 h-5 w-5 text-muted-foreground" />

                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: `${fillPercentage}%` }}
                  >
                    <Star className="h-5 w-5 fill-primary text-primary" />
                  </div>
                </div>
              )
            })}
          </div>
          {reviewSummary.total > 0 ? (
            <a href="#reviews" className="font-medium text-primary ml-1 hover:underline">
              {reviewSummary.average.toFixed(1)} ({reviewSummary.total} reviews)
            </a>
          ) : (
            <span className="font-medium text-muted-foreground ml-1">No reviews yet</span>
          )}
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">{product.title}</h1>
        {product.subtitle && <p className="text-lg text-muted-foreground">{product.subtitle}</p>}
      </div>

      {/* Dynamic Variants Grid (uiStyle Engine) */}
      {product.enableVariants && activeVariantTypeIds.length > 0 && (
        <div className="flex flex-col gap-6 pt-4 border-b border-border pb-6">
          {activeVariantTypeIds.map((vType: any) => {
            const optionsForType = allAvailableOptions.filter((opt) => {
              const typeId =
                typeof opt.variantType === 'object' ? opt.variantType?.id : opt.variantType
              return typeId === vType.id
            })

            if (optionsForType.length === 0) return null

            const typeLabel = vType.title || vType.name || vType.label || 'Option'

            return (
              <div key={vType.id} className="flex flex-col gap-3">
                <span className="font-semibold text-foreground text-sm uppercase tracking-wide">
                  Select {typeLabel}
                </span>

                <div className="flex flex-wrap gap-3">
                  {optionsForType.map((opt: any) => {
                    const isSelected = selectedVariant?.options?.some(
                      (selectedOpt) =>
                        (typeof selectedOpt === 'object' ? selectedOpt.id : selectedOpt) === opt.id,
                    )

                    const activeClass = isSelected
                      ? 'border-primary ring-1 ring-primary bg-primary/5'
                      : 'border-border hover:border-primary/50 bg-card'

                    const optLabel = opt.label || opt.name || opt.title || ''

                    // uiStyle: Color Swatch
                    if (vType.uiStyle === 'color') {
                      return (
                        <button
                          key={opt.id}
                          onClick={() => handleOptionSelect(opt.id, vType.id)}
                          className={`flex items-center gap-2 rounded-full border p-1 pr-3 transition-all ${activeClass}`}
                        >
                          <div
                            className="h-6 w-6 rounded-full border border-black/10"
                            style={{ backgroundColor: opt.colorCode || '#ccc' }}
                          />
                          {vType.showLabel !== false && (
                            <span className="text-sm font-medium">{optLabel}</span>
                          )}
                        </button>
                      )
                    }

                    // uiStyle: Thumbnail Image
                    if (vType.uiStyle === 'thumbnail') {
                      const mediaUrl =
                        typeof opt.thumbnailMedia === 'object' ? opt.thumbnailMedia?.url : null
                      return (
                        <button
                          key={opt.id}
                          onClick={() => handleOptionSelect(opt.id, vType.id)}
                          className={`flex flex-col items-center gap-2 rounded-md border p-2 transition-all ${activeClass}`}
                        >
                          {mediaUrl ? (
                            <div className="relative h-12 w-12 overflow-hidden rounded-sm">
                              <Image src={mediaUrl} alt={optLabel} fill className="object-cover" />
                            </div>
                          ) : (
                            <div className="h-12 w-12 bg-muted rounded-sm" />
                          )}
                          {vType.showLabel !== false && (
                            <span className="text-xs font-medium">{optLabel}</span>
                          )}
                        </button>
                      )
                    }

                    // uiStyle: Text Button (Default)
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleOptionSelect(opt.id, vType.id)}
                        className={`flex items-center justify-center rounded-md border px-5 py-2.5 text-sm font-medium transition-colors ${activeClass}`}
                      >
                        {optLabel}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pricing & Action Row */}
      <div className="flex flex-col gap-4 pt-2">
        <div className="flex items-baseline gap-2">
          <div className="text-3xl font-bold text-foreground">
            <Price amount={typeof activePrice === 'number' ? activePrice : 0} currencyCode="INR" />
          </div>
          <span className="text-sm text-muted-foreground">Inclusive of all taxes.</span>
        </div>

        {typeof availableStock === 'number' && availableStock > 0 && (
          <p className="text-sm font-medium text-destructive">
            Only {availableStock} left in stock!
          </p>
        )}

        <div className="flex items-center gap-4">
          <div className="flex items-center rounded-md border border-input bg-background h-12">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="flex h-full w-12 items-center justify-center text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>

            <span className="w-8 text-center font-medium">{quantity}</span>

            <button
              onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
              disabled={quantity >= maxQuantity}
              className="flex h-full w-12 items-center justify-center text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <Button
            size="lg"
            className="h-12 flex-1 text-lg font-semibold"
            disabled={disabled || isAddingToCart}
            onClick={handleAddToCart}
          >
            {isAddingToCart ? 'Adding...' : disabled ? 'Out of Stock' : 'Add To Cart'}
          </Button>
        </div>
      </div>

      {/* Value Adds & Offers */}
      {product.offers && product.offers.length > 0 && (
        <div className="mt-4 flex flex-col gap-3 rounded-lg border border-dashed border-primary/50 bg-primary/5 p-4">
          <span className="font-semibold text-foreground">Offers for you:</span>
          <ul className="flex flex-col gap-2">
            {product.offers.map((offer, idx) => (
              <li key={idx} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{offer.title}</span>
                {offer.promoCode && (
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(offer.promoCode!)
                      toast.success('Promo code copied!')
                    }}
                    className="flex items-center gap-1 font-mono font-medium text-primary hover:opacity-80 transition-opacity"
                  >
                    {offer.promoCode} <Copy className="h-3 w-3" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Trust Signals */}
      {product.trustSignals && product.trustSignals.length > 0 && (
        <div className="mt-2 flex flex-col gap-2">
          {product.trustSignals.map((signal, idx) => {
            const Icon = trustSignalIcons[signal.type ?? 'shield'] ?? Shield

            return (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-md bg-secondary/50 px-4 py-3 text-sm font-medium text-secondary-foreground"
              >
                <Icon className="h-5 w-5 shrink-0 text-primary" />
                {signal.label}
              </div>
            )
          })}
        </div>
      )}

      {/* Delivery Estimate */}
      <div className="mt-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Truck className="size-4 text-muted-foreground" />
          <span className="text-sm font-semibold text-foreground">Check delivery availability</span>
        </div>

        <div className="flex max-w-sm items-center gap-2">
          <div className="relative flex-1">
            <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Enter 6-digit PIN code"
              className="h-11 rounded-lg pl-9 text-sm"
              value={pincode}
              onChange={(e) => {
                setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))
                setDeliveryResult(null)
              }}
              maxLength={6}
              inputMode="numeric"
            />
          </div>

          <Button
            variant="outline"
            className="h-11 rounded-lg px-5 font-semibold text-sm"
            onClick={handleCheckDelivery}
            disabled={isCheckingDelivery || pincode.length !== 6}
          >
            {isCheckingDelivery ? <Loader2 className="size-4 animate-spin" /> : 'CHECK'}
          </Button>
        </div>

        {deliveryResult && (
          <div
            className={`flex max-w-sm items-start gap-3 rounded-lg border p-3 ${
              deliveryResult.available
                ? 'border-green-200 bg-green-50/50 dark:border-green-900 dark:bg-green-950/20'
                : 'border-destructive/20 bg-destructive/5'
            }`}
          >
            {deliveryResult.available ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-600" />
            ) : (
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            )}

            <div className="flex flex-col gap-1 text-sm">
              <span
                className={`font-semibold ${
                  deliveryResult.available
                    ? 'text-green-700 dark:text-green-500'
                    : 'text-destructive'
                }`}
              >
                {deliveryResult.available
                  ? `Delivery available to ${pincode}`
                  : 'Delivery unavailable'}
              </span>

              {deliveryResult.available ? (
                <>
                  {deliveryResult.estimatedDeliveryDays && (
                    <span className="text-muted-foreground">
                      Estimated delivery in {deliveryResult.estimatedDeliveryDays} days
                    </span>
                  )}

                  {deliveryResult.estimatedDelivery && (
                    <span className="text-muted-foreground">
                      Expected by {deliveryResult.estimatedDelivery}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-muted-foreground">
                  {deliveryResult.message || 'Delivery is not available for this PIN code.'}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
