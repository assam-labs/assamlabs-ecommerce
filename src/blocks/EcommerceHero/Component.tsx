import type {
  Category,
  EcommerceHeroBlock as EcommerceHeroBlockProps,
  Product,
} from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import { CategoryCarousel } from '@/components/CategoryCarousel'
import { ProductMosaicGrid } from '@/components/ProductMosaicGrid'

export const EcommerceHero: React.FC<EcommerceHeroBlockProps> = async ({
  heading,
  subheading,
  products,
  categories,
}) => {
  const selectedCategories = (categories ?? []).filter(
    (category): category is Category => typeof category === 'object',
  )

  const productIDs = (products ?? []).map((product) =>
    typeof product === 'object' ? product.id : product,
  )

  let selectedProducts: Product[] = []

  if (productIDs.length > 0) {
    const payload = await getPayload({ config: configPromise })

    const { docs } = await payload.find({
      collection: 'products',
      draft: false,
      overrideAccess: false,
      limit: 6,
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

    const productsById = new Map(docs.map((product) => [String(product.id), product as Product]))

    selectedProducts = productIDs
      .map((id) => productsById.get(String(id)))
      .filter((product): product is Product => Boolean(product))
  }

  return (
    <section>
      <div className="container">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-5 flex items-center justify-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            <span className="h-px w-8 bg-border" />
            <span>Discover something new</span>
            <span className="h-px w-8 bg-border" />
          </div>

          <h1 className="text-5xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-6xl md:text-7xl lg:text-8xl">
            {heading}
          </h1>

          {subheading && (
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg md:text-xl">
              {subheading}
            </p>
          )}
        </div>

        {selectedCategories.length > 0 && (
          <div className="mt-10">
            <CategoryCarousel categories={selectedCategories} />
          </div>
        )}

        {selectedProducts.length > 0 && (
          <div className="mt-10">
            <ProductMosaicGrid products={selectedProducts} />
          </div>
        )}
      </div>
    </section>
  )
}
