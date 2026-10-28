'use client'

import { useEffect, useRef, useState } from 'react'

type ShippingItem = {
  productId: string | number
  variantId?: string | number | null
  quantity: number
}

export type SelectedShippingOption = {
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

type RatesResponse = {
  error?: string
  rates?: {
    data?: {
      available_courier_companies?: Array<{
        courier_company_id?: number
        courier_name?: string
        rate?: number
        freight_charge?: number
        estimated_delivery_days?: string | number
        etd?: string
        rating?: number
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
  const [selectedCourierId, setSelectedCourierId] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Keep the latest callback without restarting the request on every render.
  const onSelectionChangeRef = useRef(onSelectionChange)

  useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange
  }, [onSelectionChange])

  const itemsKey = JSON.stringify(items ?? [])

  useEffect(() => {
    const pincode = destinationPincode?.trim() ?? ''

    setCouriers([])
    setSelectedCourierId(null)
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
            const rate = Number(courier.rate ?? courier.freight_charge)
            const courierId = Number(courier.courier_company_id)

            if (
              !Number.isFinite(courierId) ||
              !courier.courier_name ||
              !Number.isFinite(rate) ||
              rate < 0
            ) {
              return null
            }

            return {
              courierId,
              courierName: courier.courier_name,
              rate,
              estimatedDeliveryDays: String(courier.estimated_delivery_days ?? 'Not available'),
              estimatedDeliveryDate: courier.etd ?? '',
              rating:
                typeof courier.rating === 'number' && Number.isFinite(courier.rating)
                  ? courier.rating
                  : null,
            }
          })
          .filter((courier): courier is CourierOption => courier !== null)
          .sort((a, b) => a.rate - b.rate)

        if (options.length === 0) {
          setError('No shipping options are available for this address.')
          setCouriers([])
          return
        }

        setCouriers(options)

        const cheapestCourier = options[0]

        setSelectedCourierId(cheapestCourier.courierId)

        onSelectionChangeRef.current({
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
    setSelectedCourierId(courier.courierId)

    onSelectionChangeRef.current({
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
            onClick={() => {
              // Trigger a fresh request by changing the URL-independent
              // component state through a page reload only when necessary.
              window.location.reload()
            }}
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !error && couriers.length > 0 && (
        <fieldset className="flex flex-col gap-3" disabled={isLoading}>
          <legend className="sr-only">Choose a shipping courier</legend>

          {couriers.map((courier) => {
            const selected = selectedCourierId === courier.courierId

            return (
              <label
                key={courier.courierId}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                  selected ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'
                }`}
              >
                <input
                  type="radio"
                  name="shippingCourier"
                  value={courier.courierId}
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

      {!isLoading && !error && couriers.length > 0 && !selectedCourierId && (
        <p className="text-sm text-muted-foreground">Select a shipping option to continue.</p>
      )}
    </section>
  )
}
