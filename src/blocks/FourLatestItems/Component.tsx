import { ProductGridItem2 } from '@/components/ProductGridItem2'
import type { FourLatestItemsBlock as FourLatestItemsBlockProps, Product } from '@/payload-types'
import { addReviewSummariesToProducts } from '@/utilities/addReviewSummariesToProducts'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

export const FourLatestItemsBlock: React.FC<FourLatestItemsBlockProps> = async ({
  heading,
  products,
}) => {
  if (!products?.length) return null

  const productIDs = products.map((product) => (typeof product === 'object' ? product.id : product))

  const payload = await getPayload({
    config: configPromise,
  })

  const { docs } = await payload.find({
    collection: 'products',
    draft: false,
    overrideAccess: false,
    limit: 5,
    pagination: false,
    depth: 2,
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

  const productMap = new Map((docs as Product[]).map((product) => [product.id, product]))

  const orderedProducts = productIDs
    .map((id) => productMap.get(id))
    .filter((product): product is Product => Boolean(product))

  if (!orderedProducts.length) return null

  const productsWithReviews = await addReviewSummariesToProducts(orderedProducts)

  return (
    <section className="bg-background">
      <div className="container">
        {heading && (
          <div className="mb-10 text-center">
            <div className="flex items-center justify-center gap-4">
              <span className="h-px w-10 bg-border sm:w-16" />

              <h2 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                {heading}
              </h2>

              <span className="h-px w-10 bg-border sm:w-16" />
            </div>

            <div className="mt-3 flex justify-end">
              <a
                href="/shop"
                className="text-sm font-semibold text-primary transition-colors hover:opacity-70"
              >
                View all
              </a>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {productsWithReviews.map((product) => (
            <ProductGridItem2 key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
