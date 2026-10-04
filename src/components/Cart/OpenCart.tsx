import { Button } from '@/components/ui/button'
import clsx from 'clsx'
import { ShoppingCart } from 'lucide-react'

export function OpenCartButton({
  className,
  quantity,
  ...rest
}: {
  className?: string
  quantity?: number
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className={clsx('relative h-10 w-10 rounded-full hover:cursor-pointer', className)}
      {...rest}
    >
      <ShoppingCart className="h-5 w-5 text-foreground" />
      <span className="sr-only">Cart</span>

      {quantity ? (
        <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-sm">
          {quantity}
        </div>
      ) : null}
    </Button>
  )
}
