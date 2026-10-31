import { OrderStatus } from '@/components/OrderStatus'
import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import type { Media, Order, Product } from '@/payload-types'
import { formatDateTime } from '@/utilities/formatDateTime'
import { formatOrderId } from '@/utilities/formatOrderId'
import { ArrowUpRight, Package } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

type Props = {
  order: Order
}

export const OrderItemWithImage: React.FC<Props> = ({ order }) => {
  const items = order.items ?? []
  const previewItems = items.slice(0, 3)

  return (
    <article className="overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/40">
      {/* Order metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <p className="font-mono text-xs font-medium tracking-wide">
            ORDER #{formatOrderId(order.id)}
          </p>

          <span className="hidden size-1 rounded-full bg-border sm:block" />

          <time dateTime={order.createdAt} className="text-xs text-muted-foreground">
            {formatDateTime({
              date: order.createdAt,
              format: 'MMMM dd, yyyy',
            })}
          </time>
        </div>

        {order.status && <OrderStatus status={order.status} />}
      </div>

      {/* Products and total */}
      <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8 sm:p-5">
        {/* Product previews */}
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {previewItems.map((item, index) => {
              const product =
                item.product && typeof item.product === 'object' ? (item.product as Product) : null

              const galleryImage = product?.gallery?.[0]?.image

              const image =
                galleryImage && typeof galleryImage === 'object' ? (galleryImage as Media) : null

              return (
                <div
                  key={item.id ?? index}
                  className="relative size-[76px] shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:size-[88px]"
                >
                  {image?.url ? (
                    <Image
                      src={image.url}
                      alt={product?.title ?? 'Ordered product'}
                      fill
                      sizes="88px"
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center">
                      <Package className="size-5 text-muted-foreground" />
                    </div>
                  )}
                </div>
              )
            })}

            {items.length > 3 && (
              <div className="flex size-[76px] shrink-0 flex-col items-center justify-center rounded-md border border-dashed border-border bg-muted/30 sm:size-[88px]">
                <span className="text-lg font-semibold tabular-nums">+{items.length - 3}</span>
                <span className="text-[10px] text-muted-foreground">More</span>
              </div>
            )}

            {items.length === 0 && (
              <div className="flex size-[76px] items-center justify-center rounded-md bg-muted">
                <Package className="size-5 text-muted-foreground" />
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            {items.length} {items.length === 1 ? 'item' : 'items'} in this order
          </p>
        </div>

        {/* Order total */}
        <div className="flex items-center justify-between gap-4 border-t border-border pt-4 sm:min-w-[180px] sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:py-2 sm:pl-8 sm:pt-2">
          <div className="sm:text-right">
            <p className="mb-1 text-xs text-muted-foreground">Order Total</p>

            {typeof order.amount === 'number' && (
              <Price
                className="text-xl font-semibold tracking-tight sm:text-2xl"
                amount={order.amount}
                currencyCode={order.currency ?? undefined}
              />
            )}
          </div>

          <Button variant="outline" size="sm" asChild>
            <Link href={`/orders/${order.id}`}>
              View Order
              <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  )
}
