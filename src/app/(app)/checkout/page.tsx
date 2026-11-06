import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import { CheckoutPage } from '@/components/checkout/CheckoutPage'

export default async function Checkout() {
  const payload = await getPayload({ config: configPromise })

  const settings = await payload.findGlobal({
    slug: 'site-settings',
    depth: 0,
  })

  return (
    <div className="container flex min-h-[90vh]">
      <h1 className="sr-only">Checkout</h1>

      <CheckoutPage
        paymentSettings={{
          displayName: settings.payment?.displayName || 'My Store',
          description: settings.payment?.description || 'Order payment',
        }}
        threshold={settings.shipping?.freeShippingThreshold ?? 0}
      />
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Checkout.',
  openGraph: mergeOpenGraph({
    title: 'Checkout',
    url: '/checkout',
  }),
  title: 'Checkout',
}
