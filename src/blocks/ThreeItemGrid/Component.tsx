import type { Product, ThreeItemGridBlock as ThreeItemGridBlockProps } from '@/payload-types'

import { GridTileImage } from '@/components/Grid/tile'
import configPromise from '@payload-config'
import Link from 'next/link'
import type { DefaultDocumentIDType } from 'payload'
import { getPayload } from 'payload'
import React from 'react'

type Props = {
  item: Product
  priority?: boolean
  size: 'full' | 'half'
}

export const ThreeItemGridItem: React.FC<Props> = ({ item, size }) => {
  let price = item.priceInINR

  if (item.enableVariants && item.variants?.docs?.length) {
    const variant = item.variants.docs[0]

    if (variant && typeof variant === 'object' && typeof variant.priceInINR === 'number') {
      price = variant.priceInINR
    }
  }

  const image =
    item.gallery?.[0]?.image && typeof item.gallery[0].image === 'object'
      ? item.gallery[0].image
      : null

  return (
    <div
      className={size === 'full' ? 'md:col-span-4 md:row-span-2' : 'md:col-span-2 md:row-span-1'}
    >
      <Link className="relative block aspect-square h-full w-full" href={`/products/${item.slug}`}>
        {image && (
          <GridTileImage
            label={{
              amount: price ?? 0,
              position: size === 'full' ? 'center' : 'bottom',
              title: item.title,
            }}
            media={image}
          />
        )}
      </Link>
    </div>
  )
}

export const ThreeItemGridBlock: React.FC<
  ThreeItemGridBlockProps & {
    id?: DefaultDocumentIDType
    className?: string
  }
> = async ({ products }) => {
  if (!products || products.length < 3) return null

  const productIDs = products
    .slice(0, 3)
    .map((product) => (typeof product === 'object' ? product.id : product))

  const payload = await getPayload({
    config: configPromise,
  })

  const { docs } = await payload.find({
    collection: 'products',
    depth: 2,
    limit: 3,
    pagination: false,
    where: {
      id: {
        in: productIDs,
      },
    },
    populate: {
      variants: {
        priceInINR: true,
      },
    },
  })

  if (docs.length < 3) return null

  const productMap = new Map(docs.map((product) => [product.id, product]))

  const resolvedProducts = productIDs
    .map((id) => productMap.get(id))
    .filter((product): product is Product => Boolean(product))

  if (resolvedProducts.length < 3) return null

  const [firstProduct, secondProduct, thirdProduct] = resolvedProducts

  return (
    <section className="container grid gap-4 md:grid-cols-6 md:grid-rows-2">
      <ThreeItemGridItem item={firstProduct} priority size="full" />
      <ThreeItemGridItem item={secondProduct} priority size="half" />
      <ThreeItemGridItem item={thirdProduct} size="half" />
    </section>
  )
}
