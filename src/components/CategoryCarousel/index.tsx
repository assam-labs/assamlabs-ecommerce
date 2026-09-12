import type { Category } from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import { CategoryCard } from '@/components/CategoryCard'

export const CategoryCarousel: React.FC = async () => {
  const payload = await getPayload({ config: configPromise })

  const { docs: categories } = await payload.find({
    collection: 'categories',
    limit: 12,
    depth: 1,
    sort: 'title',
  })

  if (!categories.length) return null

  return (
    <div className="w-full overflow-x-auto pb-4 scrollbar-none">
      <div className="flex w-max gap-4 px-4 sm:mx-auto sm:px-0">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category as Category} />
        ))}
      </div>
    </div>
  )
}
