import type { Product } from '@/payload-types'

import { ProductGridItem3 } from '@/components/ProductGridItem3'
import React from 'react'

type Props = {
  products: Product[]
}

export const ProductMosaicGrid: React.FC<Props> = ({ products }) => {
  if (!products.length) return null

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
      {products.slice(0, 6).map((product) => (
        <ProductGridItem3 key={product.id} product={product} />
      ))}
    </div>
  )
}
