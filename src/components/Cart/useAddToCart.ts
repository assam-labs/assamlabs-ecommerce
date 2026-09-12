'use client'

import type { Product, Variant } from '@/payload-types'

import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { useSearchParams } from 'next/navigation'
import { useCallback, useMemo } from 'react'
import { toast } from 'sonner'

export function useAddToCart(product: Product) {
    const { addItem, cart, isLoading } = useCart()
    const searchParams = useSearchParams()

    const variants = product.variants?.docs || []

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
                return validVariant
            }
        }

        return undefined
    }, [product.enableVariants, searchParams, variants])

    const addToCart = useCallback(
        async (e?: React.MouseEvent<HTMLButtonElement>) => {
            e?.preventDefault()
            e?.stopPropagation()

            await addItem({
                product: product.id,
                variant: selectedVariant?.id ?? undefined,
            })

            toast.success('Item added to cart.')
        },
        [addItem, product, selectedVariant],
    )

    const disabled = useMemo(() => {
        const existingItem = cart?.items?.find((item) => {
            const productID =
                typeof item.product === 'object'
                    ? item.product?.id
                    : item.product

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
        } else {
            if (product.inventory === 0) return true
        }

        return false
    }, [selectedVariant, cart?.items, product])

    return {
        addToCart,
        disabled,
        isLoading,
        selectedVariant,
    }
}