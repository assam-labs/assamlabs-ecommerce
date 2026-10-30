'use client'

import { useEffect, useRef, useState } from 'react'

type ShippingItem = {
  productId: string | number
  variantId?: string | number | null
  quantity: number
}

export type SelectedShippingOption = {
  hash: string
  courierId: number
  courierName: string
  rate: number
  estimatedDeliveryDays: string
  estimatedDeliveryDate: string
}

type CourierOption = SelectedShippingOption & {
  rating: number | null
}

type ShippingOptionsProps = {
  destinationPincode?: string | null
  items: ShippingItem[]
  onSelectionChange: (option: SelectedShippingOption | null) => void
}

export type RatesResponse = {
  error?: string
  rates?: {
    data?: {
      available_courier_companies?: Array<{
        hash?: string
        courierId?: number
        courierName?: string
        rate?: number
        estimatedDeliveryDays?: string
        estimatedDeliveryDate?: string
        rating?: number | null
      }>
    }
  }
}

export function ShippingOptions({
  destinationPincode,
  items,
  onSelectionChange,
}: ShippingOptionsProps) {
  const [couriers, setCouriers] = useState<CourierOption[]>([])
  const [selectedCourierHash, setSelectedCourierHash] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSelectionChangeRef = useRef(onSelectionChange)

  useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange
  }, [onSelectionChange])

  const itemsKey = JSON.stringify(items ?? [])

  useEffect(() => {
    const pincode = destinationPincode?.trim() ?? ''

    setCouriers([])
    setSelectedCourierHash(null)
    setError(null)
    onSelectionChangeRef.current(null)

    if (!pincode || !/^\d{6}$/.test(pincode) || !itemsKey) {
      setIsLoading(false)
      return
    }

    let parsedItems: ShippingItem[]

    try {
      parsedItems = JSON.parse(itemsKey) as ShippingItem[]
    } catch {
      setError('Unable to read the cart items.')
      setIsLoading(false)
      return
    }

    if (!parsedItems.length) {
      setIsLoading(false)
      return
    }

    const controller = new AbortController()

    async function fetchRates() {
      setIsLoading(true)

      try {
        const response = await fetch('/api/shipping/rates', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            destinationPincode: pincode,
            items: parsedItems,
          }),
          cache: 'no-store',
          signal: controller.signal,
        })

        const data = (await response.json()) as RatesResponse

        if (!response.ok) {
          throw new Error(data.error || 'Unable to fetch shipping rates.')
        }

        const availableCouriers = data.rates?.data?.available_courier_companies ?? []

        const options: CourierOption[] = availableCouriers
          .map((courier) => {
            const rate = Number(courier.rate)
            const courierId = Number(courier.courierId)

            if (
              !courier.hash ||
              !Number.isFinite(courierId) ||
              !courier.courierName ||
              !Number.isFinite(rate) ||
              rate < 0
            ) {
              return null
            }

            return {
              hash: courier.hash,
              courierId,
              courierName: courier.courierName,
              rate,
              estimatedDeliveryDays: String(courier.estimatedDeliveryDays ?? 'Not available'),
              estimatedDeliveryDate: courier.estimatedDeliveryDate ?? '',
              rating:
                typeof courier.rating === 'number' && Number.isFinite(courier.rating)
                  ? courier.rating
                  : null,
            }
          })
          .filter((courier): courier is CourierOption => courier !== null)
          .sort((a, b) => a.rate - b.rate)

        if (controller.signal.aborted) return

        if (options.length === 0) {
          setError('No shipping options are available for this address.')
          setCouriers([])
          setSelectedCourierHash(null)
          onSelectionChangeRef.current(null)
          return
        }

        setCouriers(options)

        const cheapestCourier = options[0]

        setSelectedCourierHash(cheapestCourier.hash)

        onSelectionChangeRef.current({
          hash: cheapestCourier.hash,
          courierId: cheapestCourier.courierId,
          courierName: cheapestCourier.courierName,
          rate: cheapestCourier.rate,
          estimatedDeliveryDays: cheapestCourier.estimatedDeliveryDays,
          estimatedDeliveryDate: cheapestCourier.estimatedDeliveryDate,
        })
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }

        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong while fetching shipping rates.',
        )

        setCouriers([])
        setSelectedCourierHash(null)
        onSelectionChangeRef.current(null)
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void fetchRates()

    return () => controller.abort()
  }, [destinationPincode, itemsKey])

  function handleCourierChange(courier: CourierOption) {
    setSelectedCourierHash(courier.hash)

    onSelectionChangeRef.current({
      hash: courier.hash,
      courierId: courier.courierId,
      courierName: courier.courierName,
      rate: courier.rate,
      estimatedDeliveryDays: courier.estimatedDeliveryDays,
      estimatedDeliveryDate: courier.estimatedDeliveryDate,
    })
  }

  if (!destinationPincode) {
    return null
  }

  if (!/^\d{6}$/.test(destinationPincode.trim())) {
    return (
      <section className="flex flex-col gap-2">
        <h3 className="text-lg font-medium">Shipping options</h3>
        <p className="text-sm text-destructive">
          Please select an address with a valid 6-digit postal code.
        </p>
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-xl font-medium">Shipping options</h3>
        <p className="text-sm text-muted-foreground">Delivery to {destinationPincode}</p>
      </div>

      {isLoading && (
        <div
          className="flex items-center gap-3 rounded-lg border p-4"
          role="status"
          aria-live="polite"
        >
          <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
          <span className="text-sm text-muted-foreground">Calculating shipping rates...</span>
        </div>
      )}

      {!isLoading && error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4" role="alert">
          <p className="text-sm text-destructive">{error}</p>
          <button
            type="button"
            className="mt-2 text-sm font-medium underline underline-offset-4"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !error && couriers.length > 0 && (
        <fieldset className="flex flex-col gap-3" disabled={isLoading}>
          <legend className="sr-only">Choose a shipping courier</legend>

          {couriers.map((courier) => {
            const selected = selectedCourierHash === courier.hash

            return (
              <label
                key={courier.hash}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                  selected ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'
                }`}
              >
                <input
                  type="radio"
                  name="shippingCourier"
                  value={courier.hash}
                  checked={selected}
                  onChange={() => handleCourierChange(courier)}
                  className="mt-1 size-4 accent-primary"
                />

                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-medium">{courier.courierName}</span>

                  <span className="text-sm text-muted-foreground">
                    {courier.estimatedDeliveryDays === '1'
                      ? 'Estimated delivery: 1 day'
                      : `Estimated delivery: ${courier.estimatedDeliveryDays} days`}
                  </span>

                  {courier.estimatedDeliveryDate && (
                    <span className="text-xs text-muted-foreground">
                      Expected by {courier.estimatedDeliveryDate}
                    </span>
                  )}

                  {courier.rating !== null && (
                    <span className="text-xs text-muted-foreground">
                      Courier rating: {courier.rating}/5
                    </span>
                  )}
                </span>

                <span className="shrink-0 font-semibold tabular-nums">
                  ₹{courier.rate.toFixed(2)}
                </span>
              </label>
            )
          })}
        </fieldset>
      )}

      {!isLoading && !error && couriers.length > 0 && !selectedCourierHash && (
        <p className="text-sm text-muted-foreground">Select a shipping option to continue.</p>
      )}
    </section>
  )
}
