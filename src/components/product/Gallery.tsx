'use client'

import type { Product } from '@/payload-types'

import { GridTileImage } from '@/components/Grid/tile'
import { Media } from '@/components/Media'
import { Button } from '@/components/ui/button'
import { Carousel, CarouselApi, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { DefaultDocumentIDType } from 'payload'
import React, { useEffect, useState } from 'react'

type Props = {
  gallery: NonNullable<Product['gallery']>
}

export const Gallery: React.FC<Props> = ({ gallery }) => {
  const searchParams = useSearchParams()
  const [current, setCurrent] = useState(0)
  const [api, setApi] = useState<CarouselApi>()
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)

  useEffect(() => {
    if (!api) return

    const updateNavigation = () => {
      setCanScrollPrev(api.canScrollPrev())
      setCanScrollNext(api.canScrollNext())
    }

    updateNavigation()

    api.on('select', updateNavigation)
    api.on('reInit', updateNavigation)

    return () => {
      api.off('select', updateNavigation)
      api.off('reInit', updateNavigation)
    }
  }, [api])

  useEffect(() => {
    const values = Array.from(searchParams.values())

    if (values && api) {
      const index = gallery.findIndex((item) => {
        if (!item.variantOption) return false

        let variantID: DefaultDocumentIDType

        if (typeof item.variantOption === 'object') {
          variantID = item.variantOption.id
        } else {
          variantID = item.variantOption
        }

        return Boolean(values.find((value) => value === String(variantID)))
      })

      if (index !== -1) {
        setCurrent(index)
        api.scrollTo(index, true)
      }
    }
  }, [searchParams, api, gallery])

  // Keep the main image and thumbnail carousel in sync.
  const handleThumbnailClick = (index: number) => {
    setCurrent(index)
    api?.scrollTo(index)
  }

  const handlePrevious = () => {
    api?.scrollPrev()
  }

  const handleNext = () => {
    api?.scrollNext()
  }

  if (!gallery.length) return null

  const currentImage = gallery[current]?.image

  return (
    <div className="w-full">
      {/* Main Image */}
      <div className="relative mb-8 w-full overflow-hidden">
        {currentImage && (
          <Media resource={currentImage} className="w-full" imgClassName="w-full rounded-lg" />
        )}
      </div>

      {/* Thumbnail Carousel */}
      <div className="relative">
        <Carousel setApi={setApi} className="w-full" opts={{ align: 'start', loop: false }}>
          <CarouselContent>
            {gallery.map((item, i) => {
              if (typeof item.image !== 'object') return null

              return (
                <CarouselItem
                  className="basis-1/4 sm:basis-1/5"
                  key={`${item.image.id}-${i}`}
                  onClick={() => handleThumbnailClick(i)}
                >
                  <button
                    type="button"
                    aria-label={`View image ${i + 1}`}
                    aria-pressed={i === current}
                    className="block w-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <GridTileImage active={i === current} media={item.image} />
                  </button>
                </CarouselItem>
              )
            })}
          </CarouselContent>
        </Carousel>

        {/* Previous Button */}
        {canScrollPrev && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handlePrevious}
            aria-label="Previous images"
            className="absolute left-2 top-1/2 z-10 size-8 -translate-y-1/2 rounded-full bg-background/95 shadow-md backdrop-blur-sm"
          >
            <ChevronLeft className="size-4" />
          </Button>
        )}

        {/* Next Button */}
        {canScrollNext && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleNext}
            aria-label="Next images"
            className="absolute right-2 top-1/2 z-10 size-8 -translate-y-1/2 rounded-full bg-background/95 shadow-md backdrop-blur-sm"
          >
            <ChevronRight className="size-4" />
          </Button>
        )}
      </div>
    </div>
  )
}
