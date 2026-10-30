import { Grid } from '@/components/Grid'
import { Pagination } from '@/components/Pagination'

import { ProductGridItem2 } from '@/components/ProductGridItem2'
import { addReviewSummariesToProducts } from '@/utilities/addReviewSummariesToProducts'
import configPromise from '@payload-config'

import { getPayload } from 'payload'

export const metadata = {
  description: 'Search for products in the store.',
  title: 'Shop',
}

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  searchParams: Promise<SearchParams>
}

export default async function ShopPage({ searchParams }: Props) {
  const { q: searchValue, sort, category, page: pageParam } = await searchParams

  const page = Math.max(1, Number(pageParam) || 1)

  const payload = await getPayload({ config: configPromise })

  const products = await payload.find({
    collection: 'products',
    draft: false,
    overrideAccess: false,
    page,
    limit: 30,
    select: {
      title: true,
      slug: true,
      gallery: true,
      categories: true,
      priceInINR: true,
      variants: true,
      discountPercentage: true,
      inventory: true, // Add
      enableVariants: true, // Add
    },
    populate: {
      variants: {
        priceInINR: true,
        inventory: true,
      },
    },
    ...(sort ? { sort } : { sort: 'title' }),
    ...(searchValue || category
      ? {
          where: {
            and: [
              {
                _status: {
                  equals: 'published',
                },
              },
              ...(searchValue
                ? [
                    {
                      or: [
                        {
                          title: {
                            like: searchValue,
                          },
                        },
                        {
                          'meta.description': {
                            like: searchValue,
                          },
                        },
                      ],
                    },
                  ]
                : []),
              ...(category
                ? [
                    {
                      categories: {
                        contains: category,
                      },
                    },
                  ]
                : []),
            ],
          },
        }
      : {}),
  })

  const productsWithReviews = await addReviewSummariesToProducts(products.docs)

  const resultsText = products.docs.length > 1 ? 'results' : 'result'

  return (
    <div>
      {searchValue ? (
        <p className="mb-4">
          {products.docs?.length === 0
            ? 'There are no products that match '
            : `Showing ${products.docs.length} ${resultsText} for `}
          <span className="font-bold">&quot;{searchValue}&quot;</span>
        </p>
      ) : null}

      {!searchValue && products.docs?.length === 0 && (
        <p className="mb-4">No products found. Please try different filters.</p>
      )}

      {productsWithReviews.length > 0 ? (
        <>
          <Grid className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {productsWithReviews.map((product) => (
              <ProductGridItem2 key={product.id} product={product} />
            ))}
          </Grid>

          <Pagination page={products.page ?? 1} totalPages={products.totalPages ?? 1} />
        </>
      ) : null}
    </div>
  )
}
