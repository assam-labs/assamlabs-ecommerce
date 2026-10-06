'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import React from 'react'

type Props = {
  page: number
  totalPages: number
}

type PageItem = number | 'ellipsis'

export const Pagination: React.FC<Props> = ({ page, totalPages }) => {
  const searchParams = useSearchParams()

  if (totalPages <= 1) return null

  const createPageUrl = (pageNumber: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(pageNumber))

    return `?${params.toString()}`
  }

  const getPages = (): PageItem[] => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    if (page <= 2) {
      return [1, 2, 'ellipsis', totalPages]
    }

    if (page >= totalPages - 1) {
      return [1, 'ellipsis', totalPages - 1, totalPages]
    }

    return [1, 'ellipsis', page, 'ellipsis', totalPages]
  }

  return (
    <nav
      className="mt-12 flex items-center justify-center gap-1.5 sm:gap-2"
      aria-label="Pagination"
    >
      {page > 1 && (
        <Link
          href={createPageUrl(page - 1)}
          className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted sm:px-4"
        >
          Previous
        </Link>
      )}

      <div className="flex items-center gap-1">
        {getPages().map((item, index) => {
          if (item === 'ellipsis') {
            return (
              <span
                key={`ellipsis-${index}`}
                className="flex h-9 w-7 items-center justify-center text-sm text-muted-foreground"
              >
                ...
              </span>
            )
          }

          return (
            <Link
              key={item}
              href={createPageUrl(item)}
              aria-current={item === page ? 'page' : undefined}
              className={
                item === page
                  ? 'flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground'
                  : 'flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
              }
            >
              {item}
            </Link>
          )
        })}
      </div>

      {page < totalPages && (
        <Link
          href={createPageUrl(page + 1)}
          className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted sm:px-4"
        >
          Next
        </Link>
      )}
    </nav>
  )
}
