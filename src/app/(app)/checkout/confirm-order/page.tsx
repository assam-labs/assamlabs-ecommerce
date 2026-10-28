import { CheckCircle2 } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

type SearchParams = Promise<{
  orderID?: string
  email?: string
  accessToken?: string
}>

export default async function ConfirmOrderPage({
  searchParams: searchParamsPromise,
}: {
  searchParams: SearchParams
}) {
  const { orderID, email, accessToken } = await searchParamsPromise

  const queryParams = new URLSearchParams()

  if (email) queryParams.set('email', email)
  if (accessToken) queryParams.set('accessToken', accessToken)

  const queryString = queryParams.toString()

  const orderURL = orderID
    ? `/orders/${encodeURIComponent(orderID)}${queryString ? `?${queryString}` : ''}`
    : '/'

  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-12">
      <div className="flex w-full max-w-lg flex-col items-center gap-6 text-center">
        <div className="flex size-20 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
          <CheckCircle2 className="size-12" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Order placed successfully!</h1>

          <p className="text-muted-foreground">
            Your payment was successful and your order has been confirmed.
          </p>
        </div>

        {orderID && (
          <div className="w-full rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">Order number</p>
            <p className="mt-1 font-semibold">{orderID}</p>
          </div>
        )}

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          {orderID && (
            <Link
              href={orderURL}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-6 py-3 text-primary-foreground transition-opacity hover:opacity-90"
            >
              View order details
            </Link>
          )}

          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border px-6 py-3 transition-colors hover:bg-accent"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Your order has been placed successfully.',
  openGraph: mergeOpenGraph({
    title: 'Order Confirmed',
    url: '/checkout/confirm-order',
  }),
  title: 'Order Confirmed',
}
