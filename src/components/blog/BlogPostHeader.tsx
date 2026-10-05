import type { Media, User } from '@/payload-types'
import Image from 'next/image'

type BlogPostHeaderProps = {
  title: string
  featuredImage: Media
  author: User
  publishedAt: string
  displayStyle?: 'oneColumn' | 'twoColumns' | null
}

export function BlogPostHeader({
  title,
  featuredImage,
  author,
  publishedAt,
  displayStyle = 'oneColumn',
}: BlogPostHeaderProps) {
  const maxWidth = displayStyle === 'twoColumns' ? 'max-w-6xl' : 'max-w-4xl'

  return (
    <header className="container pt-12">
      <div className={`mx-auto ${maxWidth}`}>
        <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">{title}</h1>

        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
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

        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-lg">
          <Image
            src={featuredImage.url || ''}
            alt={featuredImage.alt || title}
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>
    </header>
  )
}
