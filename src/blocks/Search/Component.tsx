'use client'

import { createUrl } from '@/utilities/createUrl'
import { SearchIcon } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import React, { useState } from 'react'

import type { SearchBlock as SearchBlockProps } from '@/payload-types'

export const SearchBlock: React.FC<SearchBlockProps> = ({ heading, subheading, placeholder }) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [search, setSearch] = useState('')

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const newParams = new URLSearchParams(searchParams.toString())

    if (search.trim()) {
      newParams.set('q', search.trim())
    } else {
      newParams.delete('q')
    }

    router.push(createUrl('/shop', newParams))
  }

  return (
    <section>
      <div className="container">
        <div className="mx-auto max-w-3xl text-center">
          {heading && (
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{heading}</h2>
          )}

          {subheading && (
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{subheading}</p>
          )}

          <form onSubmit={onSubmit} className="relative mt-8">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={placeholder || 'Search...'}
              autoComplete="off"
              className="h-14 w-full rounded-lg border border-input bg-white px-5 pr-14 text-base text-foreground shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />

            <button
              type="submit"
              aria-label="Search"
              className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:opacity-90"
            >
              <SearchIcon className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
