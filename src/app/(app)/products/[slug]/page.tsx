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

function lexicalToPlainText(value: unknown): string {
  if (!value || typeof value !== 'object') return ''

  const root = value as {
    text?: string
    type?: string
    children?: unknown[]
    root?: unknown
  }

  if (typeof root.text === 'string') return root.text

  const node = root.root ?? root
  if (node !== root) return lexicalToPlainText(node)

  const text = (root.children ?? [])
    .map((child) => {
      const item = child as { type?: string; text?: string; children?: unknown[] }
      const content = lexicalToPlainText(child)

      return ['paragraph', 'heading', 'tablecell', 'listitem'].includes(item.type ?? '')
        ? `${content} `
        : content
    })
    .join('')

  return text.replace(/\s+/g, ' ').trim()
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

  const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL

  const productUrl = siteUrl ? new URL(`/products/${product.slug}`, siteUrl).toString() : undefined

  const images = [metaImage?.url, ...gallery.map((item) => item.image?.url)]
    .filter((url): url is string => Boolean(url))
    .map((url) => {
      if (/^https?:\/\//i.test(url)) return url
      return siteUrl ? new URL(url, siteUrl).toString() : undefined
    })
    .filter((url): url is string => Boolean(url))

  const variantPrices = product.enableVariants
    ? (product.variants?.docs ?? [])
        .filter(
          (variant): variant is Product =>
            typeof variant === 'object' &&
            typeof variant.priceInINR === 'number' &&
            variant.priceInINR > 0,
        )
        .map((variant) => variant.priceInINR / 100)
    : []

  const prices = variantPrices.length
    ? variantPrices
    : typeof price === 'number'
      ? [price / 100]
      : []

  const productRecord = product as Product & {
    sku?: string | null
    brand?: string | { name?: string } | null
  }

  const brandName =
    typeof productRecord.brand === 'string' ? productRecord.brand : productRecord.brand?.name

  const variantRecords = (product.enableVariants ? (product.variants?.docs ?? []) : []).filter(
    (variant): variant is NonNullable<typeof variant> & Record<string, unknown> =>
      typeof variant === 'object' && variant !== null,
  )

  const variants = variantRecords.flatMap((variant) => {
    const rawPrice = variant.priceInINR

    if (typeof rawPrice !== 'number' || rawPrice <= 0) return []

    const variantUrl =
      productUrl && variant.id != null
        ? `${productUrl}?variant=${encodeURIComponent(String(variant.id))}`
        : productUrl

    return [
      {
        '@type': 'Product',
        name:
          typeof variant.title === 'string' ? `${product.title} - ${variant.title}` : product.title,
        ...(variantUrl ? { url: variantUrl } : {}),
        ...(typeof variant.sku === 'string' ? { sku: variant.sku } : {}),
        image: images,
        offers: {
          '@type': 'Offer',
          price: (rawPrice / 100).toFixed(2),
          priceCurrency: 'INR',
          availability:
            typeof variant.inventory === 'number' && variant.inventory > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          ...(variantUrl ? { url: variantUrl } : {}),
        },
      },
    ]
  })

  const commonSchema = {
    name: product.title,
    ...(productUrl ? { url: productUrl } : {}),
    ...(lexicalToPlainText(product.description).trim()
      ? { description: lexicalToPlainText(product.description).trim() }
      : {}),
    ...(images.length ? { image: [...new Set(images)] } : {}),
    ...(reviewSummary.total > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(reviewSummary.average.toFixed(2)),
            reviewCount: reviewSummary.total,
          },
        }
      : {}),
  }

  const productJsonLd =
    product.enableVariants && variants.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'ProductGroup',
          ...commonSchema,
          productGroupID: String(product.id),
          hasVariant: variants,
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'Product',
          ...commonSchema,
          offers: {
            '@type': 'Offer',
            price:
              typeof product.priceInINR === 'number'
                ? (product.priceInINR / 100).toFixed(2)
                : undefined,
            priceCurrency: 'INR',
            availability: hasStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            ...(productUrl ? { url: productUrl } : {}),
          },
        }

  console.dir(productJsonLd, { depth: null })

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
