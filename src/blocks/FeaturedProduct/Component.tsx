import { FeaturedProduct as FeaturedProductComponent } from '@/components/FeaturedProduct'
import type { Page, Product } from '@/payload-types'
import { addReviewSummariesToProducts } from '@/utilities/addReviewSummariesToProducts'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

type FeaturedProductBlockProps = Extract<
  NonNullable<Page['layout']>[number],
  { blockType: 'featuredProduct' }
>

export const FeaturedProduct: React.FC<FeaturedProductBlockProps> = async ({
  product,
  ...props
}) => {
  if (!product) return null

  const productID = typeof product === 'object' ? product.id : product

  if (!productID) return null

  const payload = await getPayload({
    config: configPromise,
  })

  const { docs } = await payload.find({
    collection: 'products',
    draft: false,
    overrideAccess: false,
    limit: 1,
    where: {
      id: {
        equals: productID,
      },
    },
    depth: 1,
  })

  const resolvedProduct = docs[0] as Product | undefined

  if (!resolvedProduct) return null

  const [productWithReview] = await addReviewSummariesToProducts([resolvedProduct])

  return <FeaturedProductComponent product={productWithReview} {...props} />
}
