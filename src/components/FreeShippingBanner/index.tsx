interface FreeShippingBannerProps {
  threshold: number
}

export function FreeShippingBanner({ threshold }: FreeShippingBannerProps) {
  if (threshold <= 0) return null

  return (
    <div className="mb-6 rounded-lg border border-border bg-muted/40 px-4 py-3 text-center">
      <p className="text-sm font-medium">
        Enjoy <span className="font-semibold text-primary">FREE SHIPPING</span> on orders above ₹
        {threshold.toLocaleString('en-IN')}
      </p>
    </div>
  )
}
