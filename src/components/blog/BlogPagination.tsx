'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

type BlogPaginationProps = {
  page: number
  totalPages: number
}

export function BlogPagination({ page, totalPages }: BlogPaginationProps) {
  const searchParams = useSearchParams()

  if (totalPages <= 1) return null

  const createPageUrl = (pageNumber: number) => {
    const params = new URLSearchParams(searchParams.toString())

    if (pageNumber <= 1) {
      params.delete('page')
    } else {
      params.set('page', String(pageNumber))
    }

    const query = params.toString()

    return query ? `/blog?${query}` : '/blog'
  }

  return (
    <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Blog pagination">
      {page > 1 && (
        <Link
          href={createPageUrl(page - 1)}
          className="rounded-lg border px-4 py-2 text-sm transition-colors hover:bg-accent"
        >
          Previous
        </Link>
      )}

      <span className="px-4 py-2 text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>

      {page < totalPages && (
        <Link
          href={createPageUrl(page + 1)}
          className="rounded-lg border px-4 py-2 text-sm transition-colors hover:bg-accent"
        >
          Next
        </Link>
      )}
    </nav>
  )
}
