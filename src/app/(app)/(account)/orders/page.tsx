import type { Order } from '@/payload-types'
import type { Metadata } from 'next'

import { OrderItemWithImage } from '@/components/OrderItemWithImage'
import { Button } from '@/components/ui/button'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import configPromise from '@payload-config'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { headers as getHeaders } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

const ORDERS_PER_PAGE = 10

type Props = {
  searchParams: Promise<{
    page?: string
  }>
}

export default async function Orders({ searchParams }: Props) {
  const { page: pageParam } = await searchParams
  const currentPage = Math.max(1, Number(pageParam) || 1)

  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) {
    redirect(`/login?warning=${encodeURIComponent('Please login to access your orders.')}`)
  }

  let orders: Order[] = []
  let totalPages = 1
  let totalDocs = 0

  try {
    const ordersResult = await payload.find({
      collection: 'orders',
      page: currentPage,
      limit: ORDERS_PER_PAGE,
      depth: 2,
      user,
      overrideAccess: false,
      sort: '-createdAt',
      where: {
        customer: {
          equals: user.id,
        },
      },
    })

    orders = ordersResult.docs
    totalPages = ordersResult.totalPages
    totalDocs = ordersResult.totalDocs
  } catch (error) {
    console.error('Failed to fetch orders:', error)
  }

  // Handle a page number that no longer exists.
  if (currentPage > totalPages && totalDocs > 0) {
    redirect('/orders')
  }

  return (
    <div className="w-full rounded-lg border bg-primary-foreground p-4 sm:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-medium">Orders</h1>
        {totalDocs > 0 && (
          <p className="text-sm text-muted-foreground">
            {totalDocs} {totalDocs === 1 ? 'order' : 'orders'}
          </p>
        )}
      </div>

      {orders.length === 0 ? (
        <p className="text-muted-foreground">You have no orders.</p>
      ) : (
        <>
          <ul className="flex flex-col gap-4">
            {orders.map((order) => (
              <li key={order.id}>
                <OrderItemWithImage order={order} />
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-between border-t pt-6">
              <Button variant="outline" size="sm" asChild disabled={currentPage <= 1}>
                <Link
                  href={`/orders?page=${currentPage - 1}`}
                  aria-disabled={currentPage <= 1}
                  tabIndex={currentPage <= 1 ? -1 : undefined}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Link>
              </Button>

              <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>

              <Button variant="outline" size="sm" asChild disabled={currentPage >= totalPages}>
                <Link
                  href={`/orders?page=${currentPage + 1}`}
                  aria-disabled={currentPage >= totalPages}
                  tabIndex={currentPage >= totalPages ? -1 : undefined}
                >
                  Next
                  <ChevronRight className="size-4" />
                </Link>
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Your orders.',
  openGraph: mergeOpenGraph({
    title: 'Orders',
    url: '/orders',
  }),
  title: 'Orders',
}
