import { BlogCard } from '@/components/blog/BlogCard'
import { BlogPagination } from '@/components/blog/BlogPagination'
import configPromise from '@payload-config'
import { Metadata } from 'next'
import { getPayload } from 'payload'

type BlogPageProps = {
  searchParams: Promise<{
    page?: string
  }>
}

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Explore our blog for the latest updates, shopping tips, product insights, helpful guides, and inspiration.',
  openGraph: {
    title: 'Blog',
    description:
      'Explore our blog for the latest updates, shopping tips, product insights, helpful guides, and inspiration.',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Blog',
    description:
      'Explore our blog for the latest updates, shopping tips, product insights, helpful guides, and inspiration.',
  },
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { page: pageParam } = await searchParams

  const page = Math.max(1, Number(pageParam) || 1)

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 9,
    page,
    where: {
      _status: {
        equals: 'published',
      },
    },
    sort: '-publishedAt',
  })

  return (
    <main className="container my-16">
      <div className="mx-auto max-w-4xl text-center">
        <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">Our Blog</h1>

        <p className="mt-4 text-muted-foreground">Discover helpful tips, ideas, and insights.</p>
      </div>

      {result.docs.length > 0 ? (
        <>
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {result.docs.map((post) => {
              if (typeof post.featuredImage !== 'object' || typeof post.author !== 'object') {
                return null
              }

              return (
                <BlogCard
                  key={post.id}
                  title={post.title}
                  slug={post.slug}
                  featuredImage={post.featuredImage}
                  author={post.author}
                  publishedAt={post.publishedAt}
                />
              )
            })}
          </div>

          <BlogPagination page={result.page ?? 1} totalPages={result.totalPages} />
        </>
      ) : (
        <p className="mt-12 text-center text-muted-foreground">No blog posts found.</p>
      )}
    </main>
  )
}
