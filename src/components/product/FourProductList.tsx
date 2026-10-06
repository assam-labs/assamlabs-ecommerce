import type { Product } from '@/payload-types'
import { ProductGridItem2 } from '../ProductGridItem2'

type Props = {
  products: Product[]
}

export function FiveProductList({ products }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {products.slice(0, 5).map((product) => (
        <ProductGridItem2 key={product.id} product={product} />
      ))}
    </div>
  )
}
