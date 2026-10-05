import type { Media, Product } from '@/payload-types'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { GridTileImage } from '@/components/Grid/tile'
import { Price } from '@/components/Price'
import { BuyBox } from '@/components/product/BuyBox'
import { Gallery } from '@/components/product/Gallery'
import { ProductInfo } from '@/components/product/ProductInfo'
import { ProductReviews } from '@/components/product/ProductReviews'
import { Button } from '@/components/ui/button'
import { getProductReviewSummary } from '@/utilities/getProductReviewSummary'
import configPromise from '@payload-config'
import { ChevronLeftIcon } from 'lucide-react'
import { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'

type Args = {
  params: Promise<{
    slug: string
  }>
  searchParams: Promise<{
    [key: string]: string | string[] | undefined
  }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery = product.gallery?.filter((item) => typeof item.image === 'object') || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const canIndex = product._status === 'published'

  const seoImage = metaImage || (gallery.length ? (gallery[0]?.image as Media) : undefined)

  return {
    description: product.meta?.description || '',
    openGraph: seoImage?.url
      ? {
          images: [
            {
              alt: seoImage?.alt,
              height: seoImage.height!,
              url: seoImage?.url,
              width: seoImage.width!,
            },
          ],
        }
      : null,
    robots: {
      follow: canIndex,
      googleBot: {
        follow: canIndex,
        index: canIndex,
      },
      index: canIndex,
    },
    title: product.meta?.title || product.title,
  }
}

export default async function ProductPage({ params, searchParams }: Args) {
  const { slug } = await params
  const resolvedSearchParams = await searchParams
  const variantId = resolvedSearchParams.variant as string | undefined

  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  // Getting the total review of the product using psql, native query to reduce app load
  const reviewSummary = await getProductReviewSummary(product.id)

  let gallery =
    product.gallery
      ?.filter((item) => typeof item.image === 'object')
      .map((item) => ({
        ...item,
        image: item.image as Media,
      })) || []

  // 1. Re-order gallery based on active variant selection
  if (variantId && product.variants?.docs) {
    const selectedVariant = product.variants.docs.find((variant) => {
      if (typeof variant === 'object') {
        return String(variant.id) === String(variantId)
      }
      return String(variant) === String(variantId)
    })

    if (selectedVariant && typeof selectedVariant === 'object' && selectedVariant.options) {
      // Get the IDs of the active options (e.g., the specific color ID)
      const optionIds = selectedVariant.options.map((opt) =>
        typeof opt === 'object' ? opt.id : opt,
      )

      // Find the gallery image that is linked to one of these active options
      const matchedIndex = gallery.findIndex((item) => {
        const itemOptId =
          typeof item.variantOption === 'object' ? item.variantOption?.id : item.variantOption
        return itemOptId && optionIds.includes(itemOptId as string | number)
      })

      // Move the matching variant image to the front so the Gallery component displays it first
      if (matchedIndex > 0) {
        const [matchedImage] = gallery.splice(matchedIndex, 1)
        gallery.unshift(matchedImage)
      }
    }
  }

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const hasStock = product.enableVariants
    ? product?.variants?.docs?.some((variant) => {
        if (typeof variant !== 'object') return false
        return variant.inventory && variant?.inventory > 0
      })
    : product.inventory! > 0

  let price = product.priceInINR

  if (product.enableVariants && product?.variants?.docs?.length) {
    price = product?.variants?.docs?.reduce((acc, variant) => {
      if (typeof variant === 'object' && variant?.priceInINR && acc && variant?.priceInINR > acc) {
        return variant.priceInINR
      }
      return acc
    }, price)
  }

  const productJsonLd = {
    name: product.title,
    '@context': 'https://schema.org',
    '@type': 'Product',
    description: product.description,
    image: metaImage?.url,
    offers: {
      '@type': 'AggregateOffer',
      availability: hasStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      price: price,
      priceCurrency: 'INR',
    },
  }

  const relatedProducts =
    product.relatedProducts?.filter((relatedProduct) => typeof relatedProduct === 'object') ?? []

  return (
    <React.Fragment>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
        type="application/ld+json"
      />
      <div className="container pt-8 pb-8">
        <Button asChild variant="ghost" className="mb-4">
          <Link href="/shop">
            <ChevronLeftIcon className="mr-2 h-4 w-4" />
            All products
          </Link>
        </Button>
        <div className="flex flex-col gap-12 rounded-lg border p-8 md:py-12 lg:flex-row lg:gap-8 bg-primary-foreground">
          <div className="h-full w-full basis-full lg:basis-1/2">
            <Suspense
              fallback={
                <div className="relative aspect-square h-full max-h-[550px] w-full overflow-hidden bg-muted" />
              }
            >
              {Boolean(gallery?.length) && <Gallery gallery={gallery} />}
            </Suspense>
          </div>

          <div className="basis-full lg:basis-1/2">
            <BuyBox product={product} reviewSummary={reviewSummary} />
          </div>
        </div>
      </div>

      {/* Render the 2-column rich text description */}
      <ProductInfo description={product.description} />
      <section id="reviews">
        <ProductReviews productId={product.id} />
      </section>

      {product.layout?.length ? <RenderBlocks blocks={product.layout} /> : null}

      {relatedProducts.length ? (
        <div className="container">
          <RelatedProducts products={relatedProducts as Product[]} />
        </div>
      ) : null}
    </React.Fragment>
  )
}

async function RelatedProducts({ products }: { products: Product[] }) {
  if (!products.length) return null

  const payload = await getPayload({ config: configPromise })

  // Extract IDs of the related products
  const productIds = products.map((p) => (typeof p === 'object' ? p.id : p))

  // Re-fetch the related products to properly populate their virtual variant joins
  const { docs: fullRelatedProducts } = await payload.find({
    collection: 'products',
    depth: 1,
    overrideAccess: true,
    where: {
      id: { in: productIds },
    },
    populate: {
      variants: {
        priceInINR: true,
      },
    },
  })

  if (!fullRelatedProducts.length) return null

  return (
    <div className="py-12 border-t border-border mt-8">
      <h2 className="mb-6 text-2xl font-bold tracking-tight text-foreground">Related Products</h2>

      <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {fullRelatedProducts.map((product) => {
          let displayPrice = product.priceInINR
          const variants = product.variants?.docs || []

          if (variants.length) {
            const firstVariant = variants[0]
            if (
              firstVariant &&
              typeof firstVariant === 'object' &&
              typeof firstVariant.priceInINR === 'number'
            ) {
              displayPrice = firstVariant.priceInINR
            }
          }

          return (
            <li key={product.id} className="group flex flex-col w-full">
              <Link
                href={`/products/${product.slug}`}
                className="relative aspect-square w-full mb-3"
              >
                <GridTileImage media={product.meta?.image as Media} />
              </Link>

              <div className="flex flex-col gap-1">
                <Link href={`/products/${product.slug}`}>
                  <h3 className="text-sm font-medium leading-snug line-clamp-2 transition-colors group-hover:text-primary">
                    {product.title}
                  </h3>

                  <div className="text-base font-bold tracking-tight text-foreground">
                    <Price
                      amount={typeof displayPrice === 'number' ? displayPrice : 0}
                      currencyCode="INR"
                    />
                  </div>
                </Link>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const queryProductBySlug = async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'products',
    depth: 3,
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      and: [
        {
          slug: {
            equals: slug,
          },
        },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    populate: {
      variants: {
        title: true,
        priceInINR: true,
        inventory: true,
        options: true,
      },
    },
  })

  return result.docs?.[0] || null
}
