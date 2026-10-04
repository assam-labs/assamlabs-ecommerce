import { RichText } from '@/components/RichText'

export function ProductInfo({ description }: { description: any }) {
  if (!description) return null

  return (
    <div className="container py-12 border-t border-border mt-8">
      <h2 className="mb-8 text-3xl font-bold tracking-tight text-foreground">
        Product Information
      </h2>

      {/* Tailwind columns utility creates the newspaper-style flowing layout */}
      <div className="columns-1 md:columns-2 gap-12">
        <div className="prose prose-neutral dark:prose-invert max-w-none">
          <RichText data={description} enableGutter={false} />
        </div>
      </div>
    </div>
  )
}
