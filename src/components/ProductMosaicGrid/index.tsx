import type { Product } from '@/payload-types'

import { ProductGridItem3 } from '@/components/ProductGridItem3'
import React from 'react'

type Props = {
  products: Product[]
}

export const ProductMosaicGrid: React.FC<Props> = ({ products }) => {
  if (!products.length) return null

  const items = products.slice(0, 5)

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Hero product */}
      {items[0] && (
        <div className="aspect-square">
          <ProductGridItem3 product={items[0]} />
        </div>
      )}

      {/* Four smaller products */}
      <div className="grid grid-cols-2 gap-4">
        {items.slice(1).map((product) => (
          <div key={product.id} className="aspect-square">
            <ProductGridItem3 product={product} />
          </div>
        ))}
      </div>
    </div>
  )
}
