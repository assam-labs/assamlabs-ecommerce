import configPromise from '@payload-config'
import Image from 'next/image'
import Link from 'next/link'
import { getPayload } from 'payload'
import { CompanyCredit } from './CompanyCredit'

const { SITE_NAME } = process.env

export async function SiteFooterComponent() {
  const payload = await getPayload({ config: configPromise })

  const [footer, settings] = await Promise.all([
    payload.findGlobal({
      slug: 'site-footer',
      depth: 2,
    }),
    payload.findGlobal({
      slug: 'site-settings',
      depth: 1,
    }),
  ])

  const copyrightName = settings.siteName || SITE_NAME || ''
  const navGroups = footer.navGroups || []

  const copyrightText = footer.brand?.copyrightText || '© ##brand. All rights reserved.'

  const formattedCopyright = copyrightText.replaceAll('##brand', copyrightName)

  const logo = settings.logo && typeof settings.logo === 'object' ? settings.logo : null

  const siteName = settings.siteName
  const tagline = settings.tagline

  const showSiteName = footer.showSiteName !== false
  const showTagline = footer.showTagline !== false

  const showBrandText = (showSiteName && !!siteName) || (showTagline && !!tagline)

  return (
    <footer className="border-t border-border bg-background">
      <div className="container">
        {/* Main Footer */}
        <div className="grid gap-10 py-12 md:gap-12 md:py-16 lg:grid-cols-[1.2fr_2fr] lg:gap-20">
          {/* Brand */}
          <div className="flex w-full max-w-md flex-col items-start gap-2">
            <Link
              href="/"
              aria-label={`${siteName || SITE_NAME || 'Home'} homepage`}
              className="flex items-center gap-5 transition-opacity hover:opacity-80"
            >
              {/* Site Logo */}
              {logo?.url && (
                <Image
                  src={logo.url}
                  alt={logo.alt || siteName || SITE_NAME || 'Site logo'}
                  width={logo.width || 160}
                  height={logo.height || 48}
                  className="h-20 w-auto max-w-32 shrink-0 object-contain sm:h-24 sm:max-w-36"
                  unoptimized
                />
              )}

              {/* Site Name and Tagline */}
              {showBrandText && (
                <div className="flex min-w-0 flex-col gap-1">
                  {showSiteName && siteName && (
                    <span className="text-xl font-bold leading-tight text-foreground sm:text-2xl">
                      {siteName}
                    </span>
                  )}

                  {showTagline && tagline && (
                    <span className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {tagline}
                    </span>
                  )}
                </div>
              )}
            </Link>

            {/* Footer Description */}
            {footer.brand?.description && (
              <p className="max-w-sm text-sm leading-7 text-muted-foreground">
                {footer.brand.description}
              </p>
            )}
          </div>

          {/* Navigation */}
          {navGroups.length > 0 && (
            <nav
              aria-label="Footer navigation"
              className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:gap-x-12"
            >
              {navGroups.map((group) => {
                if (!group) return null

                return (
                  <div key={group.id} className="flex flex-col items-start gap-5 text-left">
                    <h3 className="text-sm font-semibold text-foreground">{group.heading}</h3>

                    <ul className="flex flex-col items-start gap-3">
                      {group.links?.map((link) => {
                        if (typeof link === 'number') return null

                        const isExternal = /^(https?:\/\/|mailto:|tel:)/i.test(link.href)

                        const className =
                          'text-sm text-muted-foreground transition-colors hover:text-primary'

                        return (
                          <li key={link.id}>
                            {isExternal ? (
                              <a
                                href={link.href}
                                target={link.newTab ? '_blank' : undefined}
                                rel={link.newTab ? 'noopener noreferrer' : undefined}
                                className={className}
                              >
                                {link.label}
                              </a>
                            ) : (
                              <Link
                                href={link.href}
                                target={link.newTab ? '_blank' : undefined}
                                rel={link.newTab ? 'noopener noreferrer' : undefined}
                                className={className}
                              >
                                {link.label}
                              </Link>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )
              })}
            </nav>
          )}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border bg-muted/40">
        <div className="container flex flex-col items-center justify-between gap-4 py-5 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-muted-foreground">{formattedCopyright}</p>

          <CompanyCredit />
        </div>
      </div>
    </footer>
  )
}
