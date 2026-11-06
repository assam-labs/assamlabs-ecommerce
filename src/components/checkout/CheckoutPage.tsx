'use client'

import { Media } from '@/components/Media'
import { Message } from '@/components/Message'
import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/providers/Auth'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useCallback, useEffect, useState } from 'react'

import { AddressItem } from '@/components/addresses/AddressItem'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'
import { CheckoutAddresses } from '@/components/checkout/CheckoutAddresses'
import { FormItem } from '@/components/forms/FormItem'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Checkbox } from '@/components/ui/checkbox'
import { Address } from '@/payload-types'
import { useAddresses, useCart, usePayments } from '@payloadcms/plugin-ecommerce/client/react'
import { ShoppingBag } from 'lucide-react'
import Script from 'next/script'
import { GoogleLoginButton } from '../auth/GoogleLoginButton'

import {
  ShippingOptions,
  type RatesResponse,
  type SelectedShippingOption,
} from '@/components/checkout/ShippingOptions'
import { FreeShippingBanner } from '../FreeShippingBanner'

interface CheckoutPageProps {
  paymentSettings: {
    displayName: string
    description: string
  }
  threshold: number
}

type RazorpayResponse = {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void
      on: (event: string, callback: (response: unknown) => void) => void
    }
  }
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ paymentSettings, threshold }) => {
  const { user } = useAuth()
  const router = useRouter()
  const { cart } = useCart()
  const [error, setError] = useState<null | string>(null)
  const { clearCart } = useCart()

  /**
   * State to manage the email input for guest checkout.
   */
  const [email, setEmail] = useState('')
  const [emailEditable, setEmailEditable] = useState(true)
  const { initiatePayment, confirmOrder } = usePayments()
  const [razorpayLoaded, setRazorpayLoaded] = useState(false)
  const { addresses } = useAddresses()
  const [shippingAddress, setShippingAddress] = useState<Partial<Address>>()
  const [billingAddress, setBillingAddress] = useState<Partial<Address>>()
  const [billingAddressSameAsShipping, setBillingAddressSameAsShipping] = useState(true)
  const [isProcessingPayment, setProcessingPayment] = useState(false)

  const [selectedShipping, setSelectedShipping] = useState<SelectedShippingOption | null>(null)

  const cartIsEmpty = !cart || !cart.items || !cart.items.length

  const effectiveShippingAddress = billingAddressSameAsShipping ? billingAddress : shippingAddress

  const canGoToPayment = Boolean(
    user && selectedShipping?.hash && effectiveShippingAddress?.postalCode && billingAddress,
  )

  // On initial load wait for addresses to be loaded and check to see if we can prefill a default one
  useEffect(() => {
    if (!shippingAddress) {
      if (addresses && addresses.length > 0) {
        const defaultAddress = addresses[0]
        if (defaultAddress) {
          setBillingAddress(defaultAddress)
        }
      }
    }
  }, [addresses])

  useEffect(() => {
    return () => {
      setShippingAddress(undefined)
      setBillingAddress(undefined)
      setBillingAddressSameAsShipping(true)
      setEmail('')
      setEmailEditable(true)
    }
  }, [])

  const handleLogout = async () => {
    try {
      await fetch('/api/users/logout', { method: 'POST' })
      window.location.reload() // Reload to clear session state globally
    } catch (error) {
      console.error('Logout failed', error)
    }
  }

  const initiatePaymentIntent = useCallback(async () => {
    setError(null)
    setProcessingPayment(true)

    try {
      const shippingAddressData = billingAddressSameAsShipping ? billingAddress : shippingAddress

      const destinationPincode = shippingAddressData?.postalCode?.trim()

      if (!selectedShipping?.courierId || !selectedShipping.hash) {
        throw new Error('Please select a shipping option.')
      }

      if (!destinationPincode || !/^\d{6}$/.test(destinationPincode)) {
        throw new Error('Please provide a valid shipping postal code.')
      }

      const items = (cart?.items ?? []).flatMap((item) => {
        if (typeof item.product !== 'object' || !item.product) {
          return []
        }

        const variant = item.variant && typeof item.variant === 'object' ? item.variant : null

        return [
          {
            productId: item.product.id,
            variantId: variant?.id ?? null,
            quantity: item.quantity ?? 1,
          },
        ]
      })

      // Refresh shipping rates to obtain a fresh quote hash.
      const ratesResponse = await fetch('/api/shipping/rates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          destinationPincode,
          items,
        }),
        cache: 'no-store',
      })

      const ratesData = (await ratesResponse.json()) as RatesResponse

      if (!ratesResponse.ok) {
        throw new Error(ratesData.error || 'Unable to refresh shipping rates.')
      }

      const availableCouriers = ratesData.rates?.data?.available_courier_companies ?? []

      const refreshedCourier = availableCouriers.find(
        (courier) =>
          Number(courier.courierId) === selectedShipping.courierId &&
          typeof courier.hash === 'string' &&
          Number.isFinite(Number(courier.rate)),
      )

      if (!refreshedCourier?.hash) {
        throw new Error(
          'The selected courier is no longer available. Please select another shipping option.',
        )
      }

      const refreshedRate = Number(refreshedCourier.rate)

      // Do not silently charge a different shipping price.
      if (Math.round(refreshedRate * 100) !== Math.round(selectedShipping.rate * 100)) {
        throw new Error(
          'The shipping price has changed. Please review the updated shipping options.',
        )
      }

      const paymentData = (await initiatePayment('razorpay', {
        additionalData: {
          ...(email ? { customerEmail: email } : {}),
          billingAddress,
          shippingAddress: {
            ...shippingAddressData,
            shippingQuoteHash: refreshedCourier.hash,
          },
        },
      })) as {
        keyId: string
        orderID: string
        amount: number
        currency: string
        transactionID: string | number
      }

      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout has not loaded. Please try again.')
      }

      const razorpay = new window.Razorpay({
        key: paymentData.keyId,
        order_id: paymentData.orderID,
        amount: paymentData.amount,
        currency: paymentData.currency,
        name: paymentSettings.displayName || 'My Store',
        description: paymentSettings.description || 'Order payment',
        prefill: {
          email: email || user?.email || '',
        },

        modal: {
          ondismiss: () => {
            setProcessingPayment(false)
          },
        },

        handler: async (response: unknown) => {
          const payment = response as RazorpayResponse

          try {
            const result = await confirmOrder('razorpay', {
              additionalData: {
                ...payment,
                customerEmail: email || user?.email,
              },
            })

            if (
              !result ||
              typeof result !== 'object' ||
              !('orderID' in result) ||
              !result.orderID
            ) {
              throw new Error('Payment succeeded, but the order could not be confirmed.')
            }

            const queryParams = new URLSearchParams()

            const accessToken =
              'accessToken' in result && typeof result.accessToken === 'string'
                ? result.accessToken
                : undefined

            if (accessToken) {
              queryParams.set('accessToken', accessToken)
            }

            clearCart()

            queryParams.set('orderID', String(result.orderID))

            router.push(`/checkout/confirm-order?${queryParams.toString()}`)
          } catch (error) {
            setProcessingPayment(false)
            setError(error instanceof Error ? error.message : 'Unable to confirm your order.')
          }
        },
      })

      razorpay.open()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to initiate payment.')
      setProcessingPayment(false)
    }
  }, [
    billingAddress,
    billingAddressSameAsShipping,
    shippingAddress,
    selectedShipping,
    cart,
    email,
    user,
    initiatePayment,
    confirmOrder,
    clearCart,
    router,
  ])

  if (cartIsEmpty && isProcessingPayment) {
    return (
      <div className="py-12 w-full items-center justify-center">
        <div className="prose dark:prose-invert text-center max-w-none self-center mb-8">
          <p>Processing your payment...</p>
        </div>
        <LoadingSpinner />
      </div>
    )
  }

  if (cartIsEmpty) {
    return (
      <div className="prose dark:prose-invert py-12 w-full items-center">
        <p>Your cart is empty.</p>
        <Link href="/shop">Continue shopping?</Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-stretch justify-stretch my-8 md:flex-row grow gap-10 md:gap-6 lg:gap-8">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setRazorpayLoaded(true)}
      />

      {!cartIsEmpty && (
        <div className="flex basis-full flex-col gap-6 rounded-lg border border-border bg-muted/30 p-5 sm:p-6 lg:basis-1/3 lg:gap-7 lg:p-7 lg:pl-8">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Your cart
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({cart?.items?.reduce((total, item) => total + (item.quantity || 0), 0)} items)
            </span>
          </h2>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('open-cart-modal'))}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Edit cart
          </button>

          {/* Cart Items */}
          <div className="flex flex-col divide-y divide-border">
            {cart?.items?.map((item, index) => {
              if (typeof item.product !== 'object' || !item.product) return null

              const {
                product,
                product: { meta, title, gallery },
                quantity,
                variant,
              } = item

              if (!quantity) return null

              let image = gallery?.[0]?.image || meta?.image
              let price = product.priceInINR

              const isVariant = Boolean(variant) && typeof variant === 'object'

              if (isVariant) {
                price = variant?.priceInINR

                const imageVariant = product.gallery?.find((galleryItem) => {
                  if (!galleryItem.variantOption) return false

                  const variantOptionID =
                    typeof galleryItem.variantOption === 'object'
                      ? galleryItem.variantOption.id
                      : galleryItem.variantOption

                  return variant?.options?.some((option) => {
                    if (typeof option === 'object') return option.id === variantOptionID
                    return option === variantOptionID
                  })
                })

                if (imageVariant && typeof imageVariant.image !== 'string') {
                  image = imageVariant.image
                }
              }

              return (
                <div className="flex items-start gap-3 py-4 first:pt-0 last:pb-0" key={index}>
                  {/* Product Image */}
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md border border-border bg-background p-1.5 sm:h-[72px] sm:w-[72px]">
                    <div className="relative h-full w-full">
                      {image && typeof image !== 'string' && (
                        <Media fill resource={image} imgClassName="rounded-sm object-cover" />
                      )}
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-1">
                      <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                        {title}
                      </p>

                      {isVariant && variant && (
                        <p className="line-clamp-1 text-xs text-muted-foreground">
                          {variant.options
                            ?.map((option) => {
                              if (typeof option === 'object') return option.label
                              return null
                            })
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      )}

                      <p className="text-xs text-muted-foreground">Qty: {quantity}</p>
                    </div>

                    {typeof price === 'number' && (
                      <Price
                        amount={price}
                        className="shrink-0 text-sm font-medium text-foreground"
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Order Summary */}
          <div className="space-y-3 border-t border-border pt-5">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <Price amount={cart.subtotal || 0} />
            </div>

            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-muted-foreground">Shipping</span>

              {selectedShipping ? (
                <Price amount={selectedShipping.rate * 100} />
              ) : (
                <span className="text-xs text-muted-foreground">Not selected</span>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
              <span className="text-sm font-semibold">Grand total</span>

              <Price
                className="text-xl font-semibold tracking-tight sm:text-2xl"
                amount={
                  (cart.subtotal || 0) + (selectedShipping?.rate ? selectedShipping.rate * 100 : 0)
                }
              />
            </div>
          </div>
        </div>
      )}

      <div className="basis-full lg:basis-2/3 flex flex-col gap-8 justify-stretch">
        <h2 className="font-medium text-3xl">Contact</h2>
        {!user && (
          <div className="w-full rounded-lg bg-accent p-4 dark:bg-black">
            <div className="flex flex-col gap-3">
              <div>
                <p className="font-medium">Sign in to continue</p>
                <p className="text-sm text-muted-foreground">
                  Sign in with Google to continue with your checkout.
                </p>
              </div>

              <GoogleLoginButton />
            </div>
          </div>
        )}
        {user ? (
          <div className="bg-accent dark:bg-card rounded-lg p-4 ">
            <div>
              <p>{user.email}</p>{' '}
              <p>
                Not you?{' '}
                <span className="underline cursor-pointer" onClick={handleLogout}>
                  Log out
                </span>
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-accent dark:bg-black rounded-lg p-4 ">
            <div>
              <p className="mb-4">Enter your email to checkout as a guest.</p>

              <FormItem className="mb-6">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  disabled={!emailEditable}
                  id="email"
                  name="email"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  type="email"
                />
              </FormItem>

              <Button
                disabled={!email || !emailEditable}
                onClick={(e) => {
                  e.preventDefault()
                  setEmailEditable(false)
                }}
                variant="default"
              >
                Continue as guest
              </Button>
            </div>
          </div>
        )}

        <h2 className="font-medium text-3xl">Address</h2>

        {billingAddress ? (
          <div>
            <AddressItem
              actions={
                <Button
                  variant={'outline'}
                  disabled={isProcessingPayment}
                  onClick={(e) => {
                    e.preventDefault()
                    setBillingAddress(undefined)
                  }}
                >
                  Remove
                </Button>
              }
              address={billingAddress}
            />
          </div>
        ) : user ? (
          <CheckoutAddresses heading="Billing address" setAddress={setBillingAddress} />
        ) : (
          <CreateAddressModal
            disabled={!email || Boolean(emailEditable)}
            callback={(address) => {
              setBillingAddress(address)
            }}
            skipSubmission={true}
          />
        )}

        <div className="flex gap-4 items-center">
          <Checkbox
            id="shippingTheSameAsBilling"
            checked={billingAddressSameAsShipping}
            disabled={isProcessingPayment || (!user && (!email || Boolean(emailEditable)))}
            onCheckedChange={(state) => {
              setBillingAddressSameAsShipping(state as boolean)
            }}
          />
          <Label htmlFor="shippingTheSameAsBilling">Shipping is the same as billing</Label>
        </div>

        {!billingAddressSameAsShipping && (
          <>
            {shippingAddress ? (
              <div>
                <AddressItem
                  actions={
                    <Button
                      variant={'outline'}
                      disabled={isProcessingPayment}
                      onClick={(e) => {
                        e.preventDefault()
                        setShippingAddress(undefined)
                      }}
                    >
                      Remove
                    </Button>
                  }
                  address={shippingAddress}
                />
              </div>
            ) : user ? (
              <CheckoutAddresses
                heading="Shipping address"
                description="Please select a shipping address."
                setAddress={setShippingAddress}
              />
            ) : (
              <CreateAddressModal
                callback={(address) => {
                  setShippingAddress(address)
                }}
                disabled={!email || Boolean(emailEditable)}
                skipSubmission={true}
              />
            )}
          </>
        )}

        {!billingAddressSameAsShipping && (
          <>{/* Your existing shipping address UI remains unchanged */}</>
        )}

        {threshold != 0 && <FreeShippingBanner threshold={threshold} />}

        {effectiveShippingAddress && (
          <ShippingOptions
            destinationPincode={effectiveShippingAddress.postalCode}
            items={(cart?.items ?? []).flatMap((item) => {
              if (typeof item.product !== 'object' || !item.product) {
                return []
              }

              const variant = item.variant && typeof item.variant === 'object' ? item.variant : null

              return [
                {
                  productId: item.product.id,
                  variantId: variant?.id ?? null,
                  quantity: item.quantity ?? 1,
                },
              ]
            })}
            onSelectionChange={setSelectedShipping}
          />
        )}

        {error && (
          <div className="my-4 space-y-4">
            <Message
              className="text-background"
              error="We couldn't complete your order. If your payment was deducted, please do not make another payment. Contact our support team with your payment details so we can verify the transaction and help you."
            />

            <Button
              onClick={(e) => {
                e.preventDefault()
                setError(null)
              }}
              variant="default"
            >
              Try again
            </Button>
          </div>
        )}

        <Button
          className="self-start"
          disabled={!canGoToPayment || !razorpayLoaded || isProcessingPayment}
          onClick={(e) => {
            e.preventDefault()
            void initiatePaymentIntent()
          }}
        >
          {isProcessingPayment ? 'Processing...' : 'Pay with Razorpay'}
        </Button>
      </div>

      {isProcessingPayment && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-background/60 backdrop-blur-md"
          role="status"
          aria-live="polite"
        >
          <div className="flex flex-col items-center gap-5 rounded-lg border bg-card/95 px-10 py-8 shadow-xl animate-in fade-in zoom-in-95 duration-300">
            <div className="relative flex size-14 items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
              <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-primary" />
            </div>

            <div className="text-center">
              <p className="text-lg font-semibold">Please wait</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Processing your payment. Please don't close this page.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
