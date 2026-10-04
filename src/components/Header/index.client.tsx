'use client'

import { Cart } from '@/components/Cart'
import { OpenCartButton } from '@/components/Cart/OpenCart'
import { CMSLink } from '@/components/Link'
import Link from 'next/link'
import { Suspense } from 'react'

import type { Header } from 'src/payload-types'
import { MobileMenu } from './MobileMenu'

import { GoogleLoginButton } from '@/components/auth/GoogleLoginButton'
import { LogoIcon } from '@/components/icons/logo'
import { cn } from '@/utilities/cn'
import { usePathname } from 'next/navigation'

type Props = {
  header: Header
}

export function HeaderClient({ header }: Props) {
  const menu = header.navItems || []
  const pathname = usePathname()

  return (
    <div className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <nav className="container flex items-center justify-between py-4">
        {/* 1. Mobile Menu (Left on Mobile, hidden on Desktop) */}
        <div className="flex shrink-0 md:hidden">
          <Suspense fallback={null}>
            <MobileMenu menu={menu} />
          </Suspense>
        </div>

        {/* 2. Logo & Desktop Nav (Centered on Mobile, Left on Desktop) */}
        <div className="flex flex-1 items-center justify-center md:justify-start md:gap-8">
          <Link className="flex shrink-0 items-center justify-center" href="/">
            <LogoIcon className="h-auto w-6" />
          </Link>

          {menu.length ? (
            <ul className="hidden items-center gap-6 md:flex">
              {menu.map((item) => (
                <li key={item.id}>
                  <CMSLink
                    {...item.link}
                    appearance="inline"
                    className={cn(
                      'text-md  tracking-wider text-primary transition-colors hover:text-foreground hover:underline hover:underline-offset-4',
                      {
                        'text-primary':
                          item.link.url && item.link.url !== '/'
                            ? pathname.includes(item.link.url)
                            : false,
                      },
                    )}
                  />
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {/* 3. Cart and Login Actions (Right on both) */}
        <div className="flex shrink-0 items-center justify-end gap-4">
          <div className="hidden w-48 md:block">
            <GoogleLoginButton />
          </div>

          <Suspense fallback={<OpenCartButton />}>
            <Cart />
          </Suspense>
        </div>
      </nav>
    </div>
  )
}
