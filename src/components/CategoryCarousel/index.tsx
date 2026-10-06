import type { Category } from '@/payload-types'

import React from 'react'

import { CategoryCard } from '@/components/CategoryCard'

type Props = {
  categories: Category[]
}

export const CategoryCarousel: React.FC<Props> = ({ categories }) => {
  if (!categories.length) return null

  return (
    <div className="w-full overflow-x-auto pb-4 scrollbar-none">
      <div className="flex w-max gap-4 px-4 sm:mx-auto sm:px-0">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </div>
  )
}
