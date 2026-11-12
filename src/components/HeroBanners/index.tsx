'use client'

import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import type { Product } from '@/payload-types'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React, { useState } from 'react'

type Marker = {
  product?: number | Product | null
  x: number
  y: number
  id?: string | null
}

type CTA = {
  label: string
  link: string
  position?: string | null
}

type AspectRatio = string | null | undefined

type MobileSettings = {
  image?: number | string | null
  aspectRatio?: AspectRatio
  enableCTA?: boolean | null
  cta?: CTA | null
  enableProductMarkers?: boolean | null
  markers?: Marker[] | null
  link?: string | null
}

type Banner = {
  image: number | string
  aspectRatio?: AspectRatio
  widthLayout?: 'container' | 'full-width' | null
  topSpacing?: 'default' | 'none' | null
  enableCTA?: boolean | null
  cta?: CTA | null
  enableProductMarkers?: boolean | null
  markers?: Marker[] | null
  link?: string | null
  useMobileBanner?: boolean | null
  mobile?: MobileSettings | null
  id?: string | null
}

type HeroBannersProps = {
  banners?: Banner[] | null
}

type BannerViewProps = {
  banner: Banner
  mobile?: boolean
  hideOverlays?: boolean
}

const getProduct = (marker: Marker): Product | null => {
  if (!marker.product || typeof marker.product !== 'object') {
    return null
  }

  return marker.product as Product
}

const getMarkerProductImage = (product: Product) => {
  const image = product.gallery?.[0]?.image

  if (image && typeof image !== 'string') {
    return image
  }

  return null
}

const getMarkerPrice = (product: Product) => {
  let price = product.priceInINR

  const variants = product.variants?.docs || []

  if (variants.length) {
    const firstVariant = variants[0]

    if (
      firstVariant &&
      typeof firstVariant === 'object' &&
      typeof firstVariant.priceInINR === 'number'
    ) {
      price = firstVariant.priceInINR
    }
  }

  return price
}

const getPositionClasses = (position?: string | null) => {
  switch (position) {
    case 'top-left':
      return 'left-6 top-6'

    case 'top-center':
      return 'left-1/2 top-6 -translate-x-1/2'

    case 'top-right':
      return 'right-6 top-6'

    case 'center-left':
      return 'left-6 top-1/2 -translate-y-1/2'

    case 'center':
      return 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'

    case 'center-right':
      return 'right-6 top-1/2 -translate-y-1/2'

    case 'bottom-left':
      return 'bottom-6 left-6'

    case 'bottom-center':
      return 'bottom-6 left-1/2 -translate-x-1/2'

    case 'bottom-right':
      return 'bottom-6 right-6'

    default:
      return 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'
  }
}

const getAspectRatio = (ratio: AspectRatio, fallback: string) => {
  return ratio || fallback
}

const ProductMarker: React.FC<{ marker: Marker }> = ({ marker }) => {
  const product = getProduct(marker)

  const [isHovered, setIsHovered] = useState(false)
  const [previewPosition, setPreviewPosition] = useState({
    left: 0,
    top: 0,
  })

  if (!product) return null

  const image = getMarkerProductImage(product)
  const price = getMarkerPrice(product)

  const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()

    const markerCenterX = rect.left + rect.width / 2

    const cardHeight = image ? 270 : 100
    const gap = 2

    let top = rect.bottom + gap

    if (top + cardHeight > window.innerHeight - 8) {
      top = rect.top - cardHeight - gap
    }

    top = Math.max(8, top)

    setPreviewPosition({
      left: markerCenterX,
      top,
    })

    setIsHovered(true)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
  }

  return (
    <>
      <div
        className="group absolute z-[100]"
        style={{
          left: `${marker.x}%`,
          top: `${marker.y}%`,
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <Link
          href={`/products/${product.slug}`}
          aria-label={`View ${product.title}`}
          className="relative flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-md transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-primary opacity-30" />

          <span className="relative h-2.5 w-2.5 rounded-full bg-primary-foreground" />
        </Link>
      </div>

      {isHovered && (
        <div
          className="pointer-events-none fixed z-[9999] w-56 -translate-x-1/2"
          style={{
            left: `${previewPosition.left}px`,
            top: `${previewPosition.top}px`,
          }}
        >
          <div className="overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-lg">
            {image && (
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <Media
                  resource={image}
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover"
                  width={400}
                  height={300}
                />
              </div>
            )}

            <div className="p-3">
              <p className="line-clamp-2 text-sm font-medium">{product.title}</p>

              {typeof price === 'number' && (
                <div className="mt-1 text-sm font-semibold text-primary">
                  <Price amount={price} currencyCode="INR" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

const BannerView: React.FC<BannerViewProps> = ({
  banner,
  mobile = false,
  hideOverlays = false,
}) => {
  const settings = mobile ? banner.mobile : banner

  if (!settings) return null

  const bannerImage = settings.image

  if (!bannerImage) return null

  const enableCTA = settings.enableCTA
  const cta = settings.cta
  const enableMarkers = settings.enableProductMarkers
  const markers = settings.markers || []
  const link = settings.link

  const aspectRatio = mobile
    ? getAspectRatio(banner.mobile?.aspectRatio, '4:5')
    : getAspectRatio(banner.aspectRatio, '2:1')

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{
        aspectRatio: aspectRatio.replace(':', ' / '),
      }}
    >
      <Media
        resource={bannerImage}
        className="absolute inset-0 h-full w-full"
        imgClassName="h-full w-full object-cover"
        width={mobile ? 1600 : 2400}
        height={mobile ? 2000 : 1200}
      />

      {!hideOverlays && (
        <>
          {!enableCTA && link && (
            <Link href={link} aria-label="View banner" className="absolute inset-0 z-10" />
          )}

          {enableCTA && cta && (
            <Link
              href={cta.link}
              className={`absolute z-30 inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 ${getPositionClasses(
                cta.position,
              )}`}
            >
              {cta.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}

          {enableMarkers &&
            markers.map((marker, index) => (
              <ProductMarker key={marker.id || index} marker={marker} />
            ))}
        </>
      )}
    </div>
  )
}

export const HeroBanners: React.FC<HeroBannersProps> = ({ banners }) => {
  const [activeIndex, setActiveIndex] = useState(0)

  if (!banners?.length) return null

  const scrollToBanner = (index: number) => {
    const nextIndex = Math.max(0, Math.min(index, banners.length - 1))

    setActiveIndex(nextIndex)

    const carousel = document.getElementById('hero-banners-carousel')
    const slide = carousel?.children[nextIndex] as HTMLElement | undefined

    slide?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'start',
    })
  }

  return (
    <section className="relative left-1/2 w-screen max-w-none -translate-x-1/2">
      <div className="relative">
        <div
          id="hero-banners-carousel"
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth pb-40 -mb-40 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onScroll={(event) => {
            const element = event.currentTarget

            if (!element.clientWidth) return

            const index = Math.round(element.scrollLeft / element.clientWidth)

            setActiveIndex(Math.max(0, Math.min(index, banners.length - 1)))
          }}
        >
          {banners.map((banner, index) => {
            const hasMobileBanner = Boolean(banner.useMobileBanner && banner.mobile?.image)

            const isFullWidth = banner.widthLayout === 'full-width'
            const hasTopSpacing = banner.topSpacing !== 'none'

            return (
              <div key={banner.id || index} className="w-full min-w-full shrink-0 snap-start">
                <div
                  className={[
                    hasTopSpacing ? 'pt-16' : '',
                    isFullWidth ? 'w-full' : 'container mx-auto',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {/* Desktop */}
                  <div className="hidden md:block">
                    <BannerView banner={banner} />
                  </div>

                  {/* Mobile */}
                  <div className="block md:hidden">
                    {hasMobileBanner ? (
                      <BannerView banner={banner} mobile />
                    ) : (
                      <BannerView banner={banner} hideOverlays />
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {banners.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous banner"
              disabled={activeIndex === 0}
              onClick={() => scrollToBanner(activeIndex - 1)}
              className="absolute left-4 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-background/90 shadow-sm backdrop-blur transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-label="Next banner"
              disabled={activeIndex === banners.length - 1}
              onClick={() => scrollToBanner(activeIndex + 1)}
              className="absolute right-4 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-background/90 shadow-sm backdrop-blur transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}

        {banners.length > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            {banners.map((banner, index) => (
              <button
                key={banner.id || index}
                type="button"
                aria-label={`Go to banner ${index + 1}`}
                aria-current={activeIndex === index}
                onClick={() => scrollToBanner(index)}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  activeIndex === index
                    ? 'w-6 bg-primary'
                    : 'w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
