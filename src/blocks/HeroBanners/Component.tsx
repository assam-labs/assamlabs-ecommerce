import { HeroBanners } from '@/components/HeroBanners'
import type { Page } from '@/payload-types'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

type HeroBannersBlockProps = Extract<
  NonNullable<Page['layout']>[number],
  { blockType: 'heroBanners' }
>

export const HeroBannersBlock: React.FC<HeroBannersBlockProps> = async ({ banners }) => {
  if (!banners?.length) return null

  const payload = await getPayload({
    config: configPromise,
  })

  const resolveMarkers = async (markers: (typeof banners)[number]['markers']) => {
    if (!markers?.length) return markers

    return Promise.all(
      markers.map(async (marker) => {
        const productID = typeof marker.product === 'object' ? marker.product?.id : marker.product

        if (!productID) {
          return marker
        }

        const { docs } = await payload.find({
          collection: 'products',
          draft: false,
          overrideAccess: false,
          limit: 1,
          where: {
            id: {
              equals: productID,
            },
          },
          depth: 1,
        })

        const product = docs[0]

        if (!product) {
          return marker
        }

        return {
          ...marker,
          product,
        }
      }),
    )
  }

  const resolvedBanners = await Promise.all(
    banners.map(async (banner) => {
      const desktopMarkers = await resolveMarkers(banner.markers)

      let mobile = banner.mobile

      if (mobile) {
        const mobileMarkers = await resolveMarkers(mobile.markers)

        mobile = {
          ...mobile,
          markers: mobileMarkers,
        }
      }

      return {
        ...banner,
        markers: desktopMarkers,
        mobile,
      }
    }),
  )

  return <HeroBanners banners={resolvedBanners} />
}
