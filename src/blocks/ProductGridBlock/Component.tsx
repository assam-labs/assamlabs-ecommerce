import { ProductGridItem4 } from '@/components/ProductGridItem4'
import type { Product, ProductGridBlock as ProductGridBlockProps } from '@/payload-types'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

export const ProductGridBlock: React.FC<ProductGridBlockProps> = async ({
  heading,
  description,
  productCount,
  selectionMode,
  category,
  categories,
  products,
}) => {
  const payload = await getPayload({ config: configPromise })

  const limit = productCount || 10

  let resolvedProducts: Product[] = []

  if (selectionMode === 'manual') {
    const productIDs = (products || []).map((product) =>
      typeof product === 'object' ? product.id : product,
    )

    if (productIDs.length) {
      const { docs } = await payload.find({
        collection: 'products',
        draft: false,
        overrideAccess: false,
        limit,
        where: {
          id: {
            in: productIDs,
          },
        },
        depth: 1,
      })

      const productMap = new Map(docs.map((product) => [product.id, product]))

      resolvedProducts = productIDs
        .map((id) => productMap.get(id))
        .filter((product): product is Product => Boolean(product))
    }
  }

  if (selectionMode === 'category' && category) {
    const categoryID = typeof category === 'object' ? category.id : category

    if (categoryID) {
      const { docs } = await payload.find({
        collection: 'products',
        draft: false,
        overrideAccess: false,
        limit,
        sort: '-createdAt',
        depth: 1,
        where: {
          categories: {
            contains: categoryID,
          },
        },
      })

      resolvedProducts = docs
    }
  }

  if (selectionMode === 'categories' && categories?.length) {
    const categoryIDs = categories.map((item) => (typeof item === 'object' ? item.id : item))

    const validCategoryIDs = categoryIDs.filter((id): id is number => typeof id === 'number')

    if (validCategoryIDs.length) {
      const { docs } = await payload.find({
        collection: 'products',
        draft: false,
        overrideAccess: false,
        limit,
        sort: '-createdAt',
        depth: 1,
        where: {
          categories: {
            in: validCategoryIDs,
          },
        },
      })

      resolvedProducts = docs
    }
  }

  if (!resolvedProducts.length) return null

  return (
    <section className="bg-background pt-10">
      <div className="container">
        {(heading || description) && (
          <div className="mb-10 text-center">
            {heading && (
              <div className="flex items-center justify-center gap-4">
                <span className="h-px w-10 bg-border sm:w-16" />

                <h2 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                  {heading}
                </h2>

                <span className="h-px w-10 bg-border sm:w-16" />
              </div>
            )}

            {description && (
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
                {description}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5 lg:gap-6">
          {resolvedProducts.map((product) => (
            <ProductGridItem4 key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
