import { RichText } from '@/components/RichText'

type BlogPostContentProps = {
  content: any
  displayStyle?: 'oneColumn' | 'twoColumns' | null
}

export function BlogPostContent({ content, displayStyle = 'oneColumn' }: BlogPostContentProps) {
  if (!content) return null

  const maxWidth = displayStyle === 'twoColumns' ? 'max-w-6xl' : 'max-w-4xl'

  return (
    <div className="container py-12">
      <div
        className={`mx-auto ${maxWidth} ${
          displayStyle === 'twoColumns' ? 'columns-1 gap-12 md:columns-2' : ''
        }`}
      >
        <div className="prose prose-neutral dark:prose-invert max-w-none">
          <RichText data={content} enableGutter={false} />
        </div>
      </div>
    </div>
  )
}
