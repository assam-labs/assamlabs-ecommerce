import type { Category, Media as MediaType } from '@/payload-types'
import Link from 'next/link'
import React from 'react'

import { Media } from '@/components/Media'

type Props = {
  category: Category
}

export const CategoryCard: React.FC<Props> = ({ category }) => {
  const image = typeof category.image === 'object' ? (category.image as MediaType) : null

  return (
    <Link
      href={`/shop?category=${category.id}`}
      className="group relative block aspect-[4/3] w-[140px] shrink-0 overflow-hidden rounded-lg border bg-card sm:w-72"
    >
      {image && (
        <Media
          resource={image}
          fill
          imgClassName="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      )}

      <div className="absolute inset-x-0 bottom-0 p-2 sm:p-4">
        <div className="rounded-lg border bg-background/85 px-2 py-1.5 backdrop-blur-sm sm:px-4 sm:py-3">
          <h3 className="text-xs font-medium sm:text-sm">{category.title}</h3>
        </div>
      </div>
    </Link>
  )
}
