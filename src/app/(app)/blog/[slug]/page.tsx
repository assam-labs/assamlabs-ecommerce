import { BlogPostContent } from '@/components/blog/BlogPostContent'
import { BlogPostHeader } from '@/components/blog/BlogPostHeader'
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

  return {
    title: post.title,
    description: post.meta?.description || '',
  }
}

export default async function BlogPostPage({ params }: Args) {
  const { slug } = await params

  const post = await queryPostBySlug({ slug })

  if (!post) return notFound()

  if (typeof post.featuredImage !== 'object' || typeof post.author !== 'object') {
    notFound()
  }

  return (
    <main>
      <BlogPostHeader
        title={post.title}
        featuredImage={post.featuredImage}
        author={post.author}
        publishedAt={post.publishedAt}
        displayStyle={post.displayStyle}
      />

      <BlogPostContent content={post.content} displayStyle={post.displayStyle} />
    </main>
  )
}
