'use client'

import type { NavigationLink } from '@/payload-types'

import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useAuth } from '@/providers/Auth'
import { cn } from '@/utilities/cn'
import { MenuIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import { GoogleLoginButton } from '@/components/auth/GoogleLoginButton'

interface Props {
  menu: NavigationLink[]
  siteName?: string | null
}

export function MobileMenu({ menu, siteName }: Props) {
  const { user } = useAuth()

  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(false)

  const closeMobileMenu = () => setIsOpen(false)

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsOpen(false)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    setIsOpen(false)
  }, [pathname, searchParams])

  const isActive = (href: string) =>
    href !== '/' && !/^(https?:\/\/|mailto:|tel:)/i.test(href)
      ? pathname === href || pathname.startsWith(`${href}/`)
      : false

  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger className="relative flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200 text-black transition-colors dark:border-neutral-700 dark:bg-black dark:text-white">
        <MenuIcon className="h-4" />
      </SheetTrigger>

      <SheetContent side="left" className="px-4">
        <SheetHeader className="px-0 pt-4 pb-0">
          <SheetTitle>{siteName ?? 'Store'}</SheetTitle>
          <SheetDescription />
        </SheetHeader>

        <div className="py-4">
          {menu.length > 0 && (
            <ul className="flex w-full flex-col">
              {menu.map((item) => {
                const external = /^(https?:\/\/|mailto:|tel:)/i.test(item.href)

                const className = cn('text-lg font-medium', {
                  'text-primary': !external && isActive(item.href),
                })

                return (
                  <li className="py-2" key={item.id}>
                    {external ? (
                      <a
                        href={item.href}
                        target={item.newTab ? '_blank' : undefined}
                        rel={item.newTab ? 'noopener noreferrer' : undefined}
                        className={className}
                        onClick={closeMobileMenu}
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        target={item.newTab ? '_blank' : undefined}
                        rel={item.newTab ? 'noopener noreferrer' : undefined}
                        className={className}
                        onClick={closeMobileMenu}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {user ? (
          <div className="mt-4">
            <h2 className="mb-4 text-xl">My account</h2>
            <hr className="my-2" />

            {/* Logged-in user */}
            <div className="flex items-center gap-3 border-b border-border py-4">
              {user.googlePicture ? (
                <img
                  src={user.googlePicture}
                  alt={user.name || 'User'}
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {user.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate font-medium">{user.name || 'Account'}</p>
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <ul className="flex flex-col gap-2 py-3">
              <li>
                <Link href="/account" className="block rounded-md px-2 py-2 hover:bg-muted">
                  Manage account
                </Link>
              </li>

              <li>
                <Link href="/orders" className="block rounded-md px-2 py-2 hover:bg-muted">
                  Orders
                </Link>
              </li>

              <li>
                <Link
                  href="/account/addresses"
                  className="block rounded-md px-2 py-2 hover:bg-muted"
                >
                  Addresses
                </Link>
              </li>

              <li className="mt-4">
                <Button asChild variant="outline" className="w-full">
                  <Link href="/logout">Log out</Link>
                </Button>
              </li>
            </ul>
          </div>
        ) : (
          <div>
            <h2 className="mb-4 text-xl">My account</h2>
            <GoogleLoginButton />
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
