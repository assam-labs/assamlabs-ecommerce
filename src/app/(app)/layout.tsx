import configPromise from '@payload-config'
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import { Suspense, type ReactNode } from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Header } from '@/components/Header'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { SiteFooterComponent } from '@/components/SiteFooter'
import { Providers } from '@/providers'

import './globals.css'

const SITE_NAME = process.env.SITE_NAME || 'Assam Labs'
const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

const SITE_DESCRIPTION = `Shop online at ${SITE_NAME}. Browse our catalog, compare options, and order with secure payments and fast delivery.`

function getMediaURL(media: unknown): string | undefined {
  if (typeof media !== 'object' || media === null || !('url' in media)) {
    return undefined
  }

  return typeof media.url === 'string' ? media.url : undefined
}

export async function generateMetadata(): Promise<Metadata> {
  await connection()

  const payload = await getPayload({ config: configPromise })

  const settings = await payload.findGlobal({
    slug: 'site-settings',
    depth: 1,
  })

  const faviconURL = getMediaURL(settings.favicon)

  return {
    metadataBase: new URL(SITE_URL),

    title: {
      default: SITE_NAME,
      template: `%s | ${SITE_NAME}`,
    },

    description: SITE_DESCRIPTION,

    robots: {
      index: true,
      follow: true,
    },

    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
    },

    twitter: {
      card: 'summary_large_image',
      ...(process.env.TWITTER_CREATOR ? { creator: process.env.TWITTER_CREATOR } : {}),
      ...(process.env.TWITTER_SITE ? { site: process.env.TWITTER_SITE } : {}),
    },

    icons: {
      icon: faviconURL
        ? [{ url: faviconURL }]
        : [
            { url: '/favicon.ico', sizes: '32x32' },
            { url: '/favicon.svg', type: 'image/svg+xml' },
          ],
    },
  }
}

const dmSans = localFont({
  src: [
    {
      path: '../../../public/fonts/DMSans-VariableFont.ttf',
      weight: '100 900',
      style: 'normal',
    },
    {
      path: '../../../public/fonts/DMSans-Italic-VariableFont.ttf',
      weight: '100 900',
      style: 'italic',
    },
  ],
  variable: '--font-dm-sans',
})

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html className={`${dmSans.variable}`} lang="en" suppressHydrationWarning data-theme="light">
      <body className="antialiased">
        <Providers>
          <AdminBar />
          <LivePreviewListener />

          <Suspense fallback={null}>
            <Header />
          </Suspense>

          <main>{children}</main>

          <SiteFooterComponent />
        </Providers>
      </body>
    </html>
  )
}
