import configPromise from '@payload-config'
import Image from 'next/image'
import Link from 'next/link'
import { getPayload } from 'payload'
import { CompanyCredit } from './CompanyCredit'

const { COMPANY_NAME, SITE_NAME } = process.env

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

  const copyrightName = COMPANY_NAME || SITE_NAME || ''
  const navGroups = footer.navGroups || []

  const copyrightText = footer.brand?.copyrightText || '© ##brand. All rights reserved.'

  const formattedCopyright = copyrightText.replaceAll('##brand', copyrightName)

  const logo = settings.logo && typeof settings.logo === 'object' ? settings.logo : null

  return (
    <footer className="border-t border-border bg-background">
      <div className="container">
        {/* Main Footer */}
        <div className="grid gap-10 py-12 md:gap-12 md:py-16 lg:grid-cols-[1.2fr_2fr] lg:gap-20">
          {/* Brand */}
          <div className="flex w-full max-w-sm flex-col items-start gap-4 text-left">
            {/* Site Logo */}
            {logo?.url && (
              <Link
                href="/"
                aria-label={`${SITE_NAME || 'Home'} homepage`}
                className="inline-flex w-fit items-center transition-opacity hover:opacity-80"
              >
                <Image
                  src={logo.url}
                  alt={logo.alt || SITE_NAME || 'Site logo'}
                  width={logo.width || 160}
                  height={logo.height || 48}
                  className="h-20 w-auto object-contain"
                  unoptimized
                />
              </Link>
            )}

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
