import type { Media, User } from '@/payload-types'
import Image from 'next/image'
import Link from 'next/link'

type BlogCardProps = {
  title: string
  slug: string
  featuredImage: Media
  author: User
  publishedAt: string
}

export function BlogCard({ title, slug, featuredImage, author, publishedAt }: BlogCardProps) {
  return (
    <article className="group">
      <Link href={`/blog/${slug}`} className="block">
        <div className="relative aspect-video overflow-hidden rounded-lg">
          <Image
            src={featuredImage.url || ''}
            alt={featuredImage.alt || title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <div className="mt-4">
          <h2 className="line-clamp-2 text-xl font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
            {title}
          </h2>

          <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
            <span>{author.name}</span>
            <span>•</span>
            <time dateTime={publishedAt}>
              {new Date(publishedAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </time>
          </div>
        </div>
      </Link>
    </article>
  )
}
