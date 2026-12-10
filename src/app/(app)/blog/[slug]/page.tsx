import { BlogPostContent } from '@/components/blog/BlogPostContent'
import { BlogPostHeader } from '@/components/blog/BlogPostHeader'
import { FiveProductList } from '@/components/product/FourProductList'
import { addReviewSummariesToProducts } from '@/utilities/addReviewSummariesToProducts'

import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

type Args = {
  params: Promise<{
    slug: string
  }>
}

const queryPostBySlug = async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    depth: 2,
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
  })

  const post = result.docs?.[0]

  if (!post) return null

  if (typeof post.author === 'number') {
    const author = await payload.findByID({
      collection: 'users',
      id: post.author,
      depth: 0,
      select: {
        id: true,
        name: true,
        googlePicture: true,
      },
    })

    post.author = author
  }

  return post
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params

  const post = await queryPostBySlug({ slug })

  if (!post) return notFound()

  const image = typeof post.featuredImage === 'object' ? post.featuredImage : null

  const description = post.meta?.description || ''

  return {
    title: post.title,
    description,

    openGraph: {
      type: 'article',
      title: post.title,
      description,
      images: image?.url
        ? [
            {
              url: image.url,
              alt: image.alt || post.title,
              width: image.width || undefined,
              height: image.height || undefined,
            },
          ]
        : undefined,
      publishedTime: post.publishedAt,
      authors: typeof post.author === 'object' && post.author.name ? [post.author.name] : undefined,
    },

    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description,
      images: image?.url ? [image.url] : undefined,
    },

    alternates: {
      canonical: `/blog/${post.slug}`,
    },

    robots: {
      index: post._status === 'published',
      follow: post._status === 'published',
    },
  }
}

export default async function BlogPostPage({ params }: Args) {
  const { slug } = await params

  const post = await queryPostBySlug({ slug })

  if (!post) return notFound()

  if (typeof post.featuredImage !== 'object' || typeof post.author !== 'object') {
    notFound()
  }

  const payload = await getPayload({ config: configPromise })

  const { docs: products } = await payload.find({
    collection: 'products',
    depth: 2,
    limit: 5,
    pagination: false,
    where: {
      _status: {
        equals: 'published',
      },
    },
    sort: '-createdAt',
  })

  // Adding review data to each product
  const productsWithReviews = await addReviewSummariesToProducts(products)

  const description = post.meta?.description || ''

  const blogPostSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description,
    image: post.featuredImage.url,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: {
      '@type': 'Person',
      name: post.author.name,
      ...(post.author.googlePicture
        ? {
            image: post.author.googlePicture,
          }
        : {}),
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `/blog/${post.slug}`,
    },
  }

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogPostSchema),
        }}
      />

      <BlogPostHeader
        title={post.title}
        featuredImage={post.featuredImage}
        author={post.author}
        publishedAt={post.publishedAt}
        displayStyle={post.displayStyle}
      />

      <BlogPostContent content={post.content} displayStyle={post.displayStyle} />

      {productsWithReviews.length > 0 && (
        <section className="container py-12">
          <FiveProductList products={productsWithReviews} />
        </section>
      )}
    </main>
  )
}
