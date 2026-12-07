'use client'

import { Cart } from '@/components/Cart'
import { OpenCartButton } from '@/components/Cart/OpenCart'
import { GoogleLoginButton } from '@/components/auth/GoogleLoginButton'
import { cn } from '@/utilities/cn'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Suspense } from 'react'

import type { Media, NavigationLink, SiteHeader } from 'src/payload-types'
import { MobileMenu } from './MobileMenu'

type Props = {
  header: SiteHeader
  siteSettings: {
    siteName?: string | null
    tagline?: string | null
    logo?: number | Media | null
  }
}

export function HeaderClient({ header, siteSettings }: Props) {
  const menu = (header.navItems || []).filter(
    (item): item is NavigationLink => typeof item === 'object' && item !== null,
  )

  const pathname = usePathname()

  const logo = siteSettings.logo && typeof siteSettings.logo === 'object' ? siteSettings.logo : null

  const siteName = siteSettings.siteName
  const tagline = siteSettings.tagline
  const PRIMARY_NAV_LIMIT = header.primaryNavLimit ?? 5
  const primaryLinks = menu.slice(0, PRIMARY_NAV_LIMIT)
  const secondaryLinks = menu.slice(PRIMARY_NAV_LIMIT)

  const isActive = (href: string) =>
    href !== '/' && !/^(https?:\/\/|mailto:|tel:)/i.test(href)
      ? pathname === href || pathname.startsWith(`${href}/`)
      : false

  const linkClassName =
    'text-base tracking-wide text-primary transition-colors hover:text-foreground hover:underline hover:underline-offset-4'

  return (
    <div className="sticky top-0 z-50 w-full bg-background">
      {/* Main Header */}
      <header className="border-b border-border">
        <nav className="container relative flex items-center justify-between gap-4 py-3">
          {/* Mobile Menu */}
          <div className="flex shrink-0 md:hidden">
            <Suspense fallback={null}>
              <MobileMenu menu={menu} siteName={siteName} />
            </Suspense>
          </div>

          {/* Brand */}
          <Link
            href="/"
            aria-label={`${siteName || 'Home'} homepage`}
            className="flex min-w-0 shrink items-center gap-3 transition-opacity hover:opacity-80"
          >
            {logo?.url && (
              <Image
                src={logo.url}
                alt={logo.alt || siteName || 'Site logo'}
                width={logo.width || 160}
                height={logo.height || 48}
                className="h-10 w-auto max-w-none shrink-0 object-contain sm:h-12"
                unoptimized
              />
            )}

            {((header.showSiteName !== false && siteName) ||
              (header.showTagline !== false && tagline)) && (
              <div className="flex min-w-0 flex-col gap-0.5">
                {header.showSiteName !== false && siteName && (
                  <span className="truncate text-base font-bold leading-tight text-foreground sm:text-lg">
                    {siteName}
                  </span>
                )}

                {header.showTagline !== false && tagline && (
                  <span className="hidden max-w-48 truncate text-xs leading-tight text-muted-foreground sm:block">
                    {tagline}
                  </span>
                )}
              </div>
            )}
          </Link>

          {/* Primary Desktop Navigation */}
          {primaryLinks.length > 0 && (
            <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 md:flex">
              {primaryLinks.map((item) => {
                const external = /^(https?:\/\/|mailto:|tel:)/i.test(item.href)

                return (
                  <li key={item.id}>
                    {external ? (
                      <a
                        href={item.href}
                        target={item.newTab ? '_blank' : undefined}
                        rel={item.newTab ? 'noopener noreferrer' : undefined}
                        className={linkClassName}
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        target={item.newTab ? '_blank' : undefined}
                        rel={item.newTab ? 'noopener noreferrer' : undefined}
                        className={cn(linkClassName, {
                          'text-foreground': isActive(item.href),
                        })}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          )}

          {/* Cart & Login */}
          <div className="flex shrink-0 items-center justify-end gap-3 sm:gap-4">
            <div className="hidden w-48 md:block">
              <GoogleLoginButton />
            </div>

            <Suspense fallback={<OpenCartButton />}>
              <Cart />
            </Suspense>
          </div>
        </nav>
      </header>

      {/* Secondary Navigation */}
      {secondaryLinks.length > 0 && (
        <nav
          aria-label="Additional navigation"
          className="hidden border-b border-border bg-muted/20 md:block"
        >
          <div className="container flex items-center justify-center py-2">
            <ul className="flex flex-wrap items-center justify-center gap-2">
              {secondaryLinks.map((item) => {
                const external = /^(https?:\/\/|mailto:|tel:)/i.test(item.href)

                const className = cn(
                  'inline-flex items-center rounded-md border border-primary/40 bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary',
                  {
                    'border-primary bg-primary/10 text-primary': !external && isActive(item.href),
                  },
                )

                return (
                  <li key={item.id}>
                    {external ? (
                      <a
                        href={item.href}
                        target={item.newTab ? '_blank' : undefined}
                        rel={item.newTab ? 'noopener noreferrer' : undefined}
                        className={className}
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        target={item.newTab ? '_blank' : undefined}
                        rel={item.newTab ? 'noopener noreferrer' : undefined}
                        className={className}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </nav>
      )}
    </div>
  )
}
