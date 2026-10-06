import React from 'react'

import { Price } from '@/components/Price'

type Props = {
  amount: number
  position?: 'bottom' | 'center'
  title: string
}

export const Label: React.FC<Props> = ({ amount, title }) => {
  return (
    <div className="absolute inset-x-0 bottom-0 p-3 @container/label">
      <div className="flex items-end justify-between gap-3 rounded-lg bg-background/90 px-3 py-2 text-sm shadow-sm">
        <h3 className="line-clamp-2 min-w-0 font-medium leading-tight text-foreground">{title}</h3>

        <Price
          amount={amount}
          className="flex-none font-semibold text-foreground"
          currencyCodeClassName="hidden @[275px]/label:inline text-muted-foreground"
        />
      </div>
    </div>
  )
}
