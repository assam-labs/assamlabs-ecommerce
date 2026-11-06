import type { Order } from '@/payload-types'
import type { Metadata } from 'next'

import { OrderStatus } from '@/components/OrderStatus'
import { Price } from '@/components/Price'
import { ProductItem } from '@/components/ProductItem'
import { AddressItem } from '@/components/addresses/AddressItem'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/utilities/formatDateTime'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import configPromise from '@payload-config'
import { ChevronLeftIcon, ExternalLink, MapPin, Truck } from 'lucide-react'
import { headers as getHeaders } from 'next/headers.js'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ email?: string; accessToken?: string }>
}

type TrackingActivity = {
  date?: string | null
  status?: string | null
  activity?: string | null
  location?: string | null
  'sr-status'?: string | null
}

type ShipmentTrack = {
  awb_code?: string | null
  courier_name?: string | null
  current_status?: string | null
  destination?: string | null
  delivered_to?: string | null
  edd?: string | null
}

type TrackingData = {
  track_status?: number
  shipment_status?: number
  shipment_track?: ShipmentTrack[]
  shipment_track_activities?: TrackingActivity[]
  track_url?: string | null
  etd?: string | null
}

function formatTrackingDate(date?: string | null) {
  if (!date) return null

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return date

  return parsedDate.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default async function Order({ params, searchParams }: PageProps) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  const { id } = await params
  const { email = '', accessToken = '' } = await searchParams

  let order: Order | null = null

  try {
    const {
      docs: [orderResult],
    } = await payload.find({
      collection: 'orders',
      user,
      overrideAccess: !Boolean(user),
      depth: 2,
      where: {
        and: [
          {
            orderId: {
              equals: id,
            },
          },
          ...(user
            ? [
                {
                  customer: {
                    equals: user.id,
                  },
                },
              ]
            : [
                {
                  accessToken: {
                    equals: accessToken,
                  },
                },
                ...(email
                  ? [
                      {
                        customerEmail: {
                          equals: email,
                        },
                      },
                    ]
                  : []),
              ]),
        ],
      },
      select: {
        amount: true,
        currency: true,
        items: true,
        customerEmail: true,
        customer: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        shippingAddress: true,
        orderId: true,
      },
    })

    const canAccessAsGuest =
      !user &&
      email &&
      accessToken &&
      orderResult &&
      orderResult.customerEmail &&
      orderResult.customerEmail === email

    const canAccessAsUser =
      user &&
      orderResult &&
      orderResult.customer &&
      (typeof orderResult.customer === 'object'
        ? orderResult.customer.id
        : orderResult.customer) === user.id

    if (orderResult && (canAccessAsGuest || canAccessAsUser)) {
      order = orderResult
    }
  } catch (error) {
    console.error(error)
  }

  if (!order) {
    notFound()
  }

  const receiptResult = await payload.find({
    collection: 'receipts',
    where: {
      order: {
        equals: order.id,
      },
    },
    limit: 1,
    depth: 2,
    overrideAccess: true,
  })

  const receipt = receiptResult.docs[0] ?? null

  // Retrieve shipment tracking, only for authenticated customers
  let trackingData: TrackingData | null = null

  if (user) {
    try {
      const trackingResult = await payload.find({
        collection: 'shipment-tracking',
        where: {
          order: {
            equals: order.id,
          },
        },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })

      const trackingRecord = trackingResult.docs[0]

      if (trackingRecord) {
        const cookie = headers.get('cookie')

        const response = await fetch(
          `${getServerSideURL()}/api/shipping/tracking/${trackingRecord.id}`,
          {
            headers: cookie ? { cookie } : {},
            cache: 'no-store',
          },
        )

        if (response.ok) {
          const result = await response.json()

          // Shiprocket may return an array containing tracking_data
          const data = Array.isArray(result) ? result[0]?.tracking_data : result?.tracking_data

          if (data) {
            const hasTrackingInfo =
              Boolean(data.shipment_track?.length) ||
              Boolean(data.shipment_track_activities?.length)

            if (hasTrackingInfo) {
              trackingData = data as TrackingData
            }
          }
        }
      }
    } catch {
      // Tracking is optional. Silently hide it if unavailable.
    }
  }

  const shipment = trackingData?.shipment_track?.[0]
  const activities = trackingData?.shipment_track_activities || []
  const estimatedDelivery = trackingData?.etd || shipment?.edd

  return (
    <div>
      {/* Order Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        {user ? (
          <Button asChild variant="ghost" size="sm">
            <Link href="/orders">
              <ChevronLeftIcon />
              All orders
            </Link>
          </Button>
        ) : (
          <div />
        )}

        <h1 className="rounded-md bg-primary/10 px-3 py-1.5 font-mono text-xs tracking-wide sm:text-sm">
          Order #{order.orderId}
        </h1>
      </div>

      {/* Order Details */}
      <div className="flex flex-col gap-8 rounded-lg border border-border bg-card px-4 py-5 sm:gap-12 sm:px-6 sm:py-6">
        {/* Order Summary */}
        <div className="grid grid-cols-2 gap-5 sm:flex sm:flex-row sm:justify-between">
          <div>
            <p className="mb-1 font-mono text-xs uppercase text-muted-foreground sm:text-sm">
              Order Date
            </p>
            <p className="text-sm sm:text-lg">
              <time dateTime={order.createdAt}>
                {formatDateTime({
                  date: order.createdAt,
                  format: 'MMMM dd, yyyy',
                })}
              </time>
            </p>
          </div>

          <div>
            <p className="mb-1 font-mono text-xs uppercase text-muted-foreground sm:text-sm">
              Total
            </p>
            {order.amount && <Price className="text-sm sm:text-lg" amount={order.amount} />}
          </div>

          {order.status && (
            <div className="col-span-2 sm:col-span-1 sm:grow sm:max-w-1/3">
              <p className="mb-1 font-mono text-xs uppercase text-muted-foreground sm:text-sm">
                Status
              </p>
              <OrderStatus className="text-sm" status={order.status} />
            </div>
          )}
        </div>

        {/* Shipment Tracking */}
        {trackingData && shipment && (
          <section className="border-t border-border pt-6 sm:pt-8">
            <div className="flex flex-col gap-6">
              {/* Heading */}
              <div className="flex items-center gap-2">
                <Truck className="size-5 shrink-0 text-primary" />
                <h2 className="font-mono text-sm uppercase text-primary/70">Shipment Tracking</h2>
              </div>

              {/* Status and Estimated Delivery */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">Current Status</p>
                  <p className="text-lg font-semibold sm:text-xl">
                    {shipment.current_status || 'Tracking available'}
                  </p>
                  {shipment.courier_name && (
                    <p className="mt-1 text-sm text-muted-foreground">{shipment.courier_name}</p>
                  )}
                </div>

                {estimatedDelivery && (
                  <div>
                    <p className="mb-1 text-xs text-muted-foreground">Estimated Delivery</p>
                    <p className="text-sm font-medium sm:text-base">
                      {formatTrackingDate(estimatedDelivery)}
                    </p>
                  </div>
                )}
              </div>

              {/* AWB Details */}
              {shipment.awb_code && (
                <div className="flex flex-col gap-3 rounded-md border border-border bg-muted/30 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="mb-1 text-xs text-muted-foreground">AWB Number</p>
                    <p className="break-all font-mono text-sm">{shipment.awb_code}</p>
                  </div>

                  {trackingData.track_url && (
                    <a
                      href={trackingData.track_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-fit shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                    >
                      Track on Shiprocket
                      <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              )}

              {/* Tracking Timeline */}
              {activities.length > 0 && (
                <div>
                  <h3 className="mb-5 text-sm font-medium">Tracking History</h3>

                  <ol className="relative flex flex-col gap-0">
                    {/* Continuous timeline line */}
                    <span className="absolute bottom-3 left-[5px] top-3 w-px bg-border" />

                    {activities.map((activity, index) => (
                      <li
                        key={`${activity.date}-${index}`}
                        className="relative grid grid-cols-[12px_minmax(0,1fr)] gap-3 pb-6 last:pb-0"
                      >
                        {/* Timeline Marker */}
                        <div className="relative z-10 flex justify-center">
                          <span
                            className={`mt-1 size-3 shrink-0 rounded-full border-2 border-background ${
                              index === 0
                                ? 'bg-primary ring-2 ring-primary/15'
                                : 'bg-muted-foreground/50'
                            }`}
                          />
                        </div>

                        {/* Activity Details */}
                        <div className="min-w-0">
                          <p className="text-sm font-medium leading-relaxed">
                            {activity.activity || activity.status}
                          </p>

                          {activity.location && (
                            <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                              <MapPin className="mt-0.5 size-3 shrink-0" />
                              <span>{activity.location}</span>
                            </p>
                          )}

                          {activity.date && (
                            <p className="mt-1.5 text-xs text-muted-foreground">
                              {formatTrackingDate(activity.date)}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Order Items */}
        {order.items && (
          <div>
            <h2 className="mb-4 font-mono text-xs uppercase text-muted-foreground sm:text-sm">
              Items
            </h2>

            <ul className="flex flex-col gap-4 sm:gap-6">
              {order.items.map((item, index) => {
                if (typeof item.product === 'string') {
                  return null
                }

                if (!item.product || typeof item.product !== 'object') {
                  return <li key={index}>This item is no longer available.</li>
                }

                const variant =
                  item.variant && typeof item.variant === 'object' ? item.variant : undefined

                return (
                  <li key={item.id}>
                    <ProductItem
                      product={item.product}
                      quantity={item.quantity}
                      variant={variant}
                    />
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {/* Order Breakdown */}
        {receipt && (
          <section className="border-t border-border pt-6 sm:pt-8">
            <h2 className="mb-5 font-mono text-xs uppercase text-muted-foreground sm:text-sm">
              Order Breakdown
            </h2>

            <div className="space-y-4">
              {receipt.items.map((item, index) => {
                const product = typeof item.product === 'object' ? item.product : null

                const variant = typeof item.variant === 'object' ? item.variant : null

                return (
                  <div
                    key={item.id ?? index}
                    className="flex items-start justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{product?.title || 'Product'}</p>

                      {variant && (
                        <p className="mt-1 text-xs text-muted-foreground">{variant.title}</p>
                      )}

                      <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <span>Qty: {item.quantity} ×</span>
                        <Price amount={item.unitPrice} />
                      </div>
                    </div>

                    <Price className="shrink-0 font-medium" amount={item.lineTotal} />
                  </div>
                )
              })}
            </div>

            <div className="my-5 border-t border-border" />

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Subtotal</span>
                <Price amount={receipt.pricing.subtotal} />
              </div>

              {receipt.pricing.discount > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Discount</span>
                  <Price amount={-receipt.pricing.discount} />
                </div>
              )}

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Shipping</span>
                <Price amount={receipt.pricing.shippingCharge} />
              </div>

              <div className="flex justify-between gap-4 border-t border-border pt-4 text-base font-semibold">
                <span>Total (Incl. All Taxes)</span>
                <Price amount={receipt.pricing.grandTotal} />
              </div>
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              Receipt issued on{' '}
              {formatDateTime({
                date: receipt.issuedAt,
                format: 'MMMM dd, yyyy',
              })}
            </p>
          </section>
        )}

        {/* Shipping Address */}
        {order.shippingAddress && (
          <div>
            <h2 className="mb-4 font-mono text-xs uppercase text-muted-foreground sm:text-sm">
              Shipping Address
            </h2>

            {/* @ts-expect-error - some kind of type hell */}
            <AddressItem address={order.shippingAddress} hideActions />
          </div>
        )}
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params

  return {
    description: `Order details for order ${id}.`,
    openGraph: mergeOpenGraph({
      title: `Order ${id}`,
      url: `/orders/${id}`,
    }),
    title: `Order ${id}`,
  }
}
